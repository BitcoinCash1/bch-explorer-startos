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

The BitcoinCash1 fork's upstream check opens a pull request here with the version
and image-tag bump whenever both explorer images for a new upstream release
exist on GHCR. Pull requests touching `startos/shims.ts`,
`startos/manifest/index.ts` or `startos/versions/current.ts` run
`scripts/check-shims.mjs` in CI.

To bump by hand:

1. Set both `dockerTag` values in `startos/manifest/index.ts` to the new version.
   Then check every patch in `startos/shims.ts` against the new images with
   `node scripts/check-shims.mjs` (or pass the tag explicitly:
   `node scripts/check-shims.mjs 3.22.0`). It fails when any backend replacement
   no longer matches, instead of letting the patch silently no-op at start.
2. Read the upstream release notes for changes to the backend files patched in
   `startos/shims.ts`, port or remove patches for moved call sites, and check the
   frontend `sed`/`awk` shims as well.
