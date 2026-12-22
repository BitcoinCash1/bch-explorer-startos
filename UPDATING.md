# Updating the upstream version

This package runs prebuilt images rather than building from source. The upstream
software is
[bitcoin-cash-explorer](https://gitlab.melroy.org/bitcoincash/bitcoin-cash-explorer),
Melroy van den Berg's Bitcoin Cash fork of
[mempool](https://github.com/mempool/mempool); the images are built from it and
published by the BitcoinCash1 org as `ghcr.io/bitcoincash1/bch-explorer-frontend`
and `ghcr.io/bitcoincash1/bch-explorer-backend`.

## Determining the upstream version

Read the latest upstream release tag:

```sh
curl -s 'https://gitlab.melroy.org/api/v4/projects/bitcoincash%2Fbitcoin-cash-explorer/releases?per_page=1' \
  | jq -r '.[0].tag_name'
```

Then confirm images for it have actually been published — a release exists before
its images do:

```sh
TOKEN=$(curl -s 'https://ghcr.io/token?scope=repository:bitcoincash1/bch-explorer-backend:pull' | jq -r .token)
curl -s -H "Authorization: Bearer $TOKEN" \
  https://ghcr.io/v2/bitcoincash1/bch-explorer-backend/tags/list | jq -r '.tags[]'
```

Both image tags track the upstream release number with no `v` prefix. The current
pin is in `startos/manifest/index.ts`, at the `dockerTag` of `images.frontend` and
`images.backend`.

## Applying the bump

The BitcoinCash1 fork opens a pull request here with the bump once both explorer
images for a new upstream release exist on GHCR. To bump by hand, set both `dockerTag`
values in `startos/manifest/index.ts` to the new version.

Either way, every patch in `startos/shims.ts` must still apply to the new images:

1. `node scripts/check-shims.mjs`, which CI runs on the pull request, applies each
   `backendCompatPatch` replacement inside the pinned backend image and fails when one
   no-ops. Port that patch to the new code, or remove it if upstream has fixed the
   difference.
2. Check the frontend `sed`/`awk` shims and `floweeRequireHook` against the new images
   by hand; the script covers only `backendCompatPatch`. Read the upstream release
   notes for changes to the files `startos/shims.ts` patches.
