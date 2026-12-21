#!/usr/bin/env bash
# Bump the package to a new upstream BCH Explorer release and commit the bump
# on the current branch.
#
#   scripts/auto-bump-pr.sh <upstream-tag>   e.g. scripts/auto-bump-pr.sh 3.22.0
#
# Sets startos/versions/current.ts to `<upstream>:0` (a new upstream always
# starts at package revision 0), refreshes the release notes in every locale,
# updates the image tags in the manifest, and commits the result.
#
# Run by the BitcoinCash1 fork open-upstream-pr.yml workflow on an auto-bump
# branch; the workflow pushes that branch to the fork and opens a pull request
# in Start9-Community/bch-explorer-startos. Merging it starts Tag and Release
# through the normal master pipeline.
set -euo pipefail

TAG="${1:-}"
if [ -z "$TAG" ]; then
  echo "Usage: $0 <upstream-tag>" >&2
  exit 1
fi
# Melroy sometimes sends v3.13.0. Versions and image tags are unprefixed.
UPSTREAM="${TAG#v}"
CURRENT_FILE=startos/versions/current.ts
MANIFEST=startos/manifest/index.ts

CURRENT_VERSION=$(sed -nE "s/^[[:space:]]*version:[[:space:]]*'([^']+)'.*/\1/p" "$CURRENT_FILE" | head -1)
CURRENT_UPSTREAM="${CURRENT_VERSION%%:*}"
if [ "$CURRENT_UPSTREAM" = "$UPSTREAM" ]; then
  echo "Already at $UPSTREAM — no bump needed"
  exit 0
fi

# Never move the version downwards. Upstream re-tags old branches and a
# repository_dispatch can arrive out of order; StartOS compares the part before
# the colon as a semver, so a lower tag is a downgrade no server can migrate to.
HIGHEST=$(printf '%s\n%s\n' "$CURRENT_UPSTREAM" "$UPSTREAM" | sort -V | tail -1)
if [ "$HIGHEST" = "$CURRENT_UPSTREAM" ]; then
  echo "::warning::Tag $UPSTREAM is older than the packaged version $CURRENT_UPSTREAM — refusing to downgrade"
  exit 0
fi

NEW_VERSION="${UPSTREAM}:0"
echo "Bumping $CURRENT_VERSION -> $NEW_VERSION"

python3 - "$CURRENT_FILE" "$NEW_VERSION" "$UPSTREAM" <<'PY'
import re, sys
path, new_version, upstream = sys.argv[1:]
src = open(path).read()
src, n = re.subn(r"(\n\s*version:\s*)'[^']+'", rf"\g<1>'{new_version}'", src, count=1)
assert n == 1, 'version line not found'
notes = {
    'en_US': f'Updates BCH Explorer to upstream {upstream}.',
    'es_ES': f'Actualiza BCH Explorer a la versión upstream {upstream}.',
    'de_DE': f'Aktualisiert BCH Explorer auf Upstream {upstream}.',
    'pl_PL': f'Aktualizuje BCH Explorer do wersji upstream {upstream}.',
    'fr_FR': f'Met à jour BCH Explorer vers la version amont {upstream}.',
}
block = 'releaseNotes: {\n' + ''.join(f"    {lang}: '{text}',\n" for lang, text in notes.items()) + '  },'
src, n = re.subn(r"releaseNotes:\s*\{.*?\n  \},", lambda m: block, src, count=1, flags=re.S)
assert n == 1, 'releaseNotes not found'
open(path, 'w').write(src)
PY

sed -i -E "s#(bch-explorer-(frontend|backend)):[0-9][^']*#\1:${UPSTREAM}#g" "$MANIFEST"

git add "$CURRENT_FILE" "$MANIFEST"
# Pass the bot identity per-invocation so a local run does not rewrite the
# clone's own git identity.
git -c user.name="github-actions[bot]" \
    -c user.email="github-actions[bot]@users.noreply.github.com" \
    commit -m "feat: bump BCH Explorer to upstream ${UPSTREAM} (${NEW_VERSION})"
