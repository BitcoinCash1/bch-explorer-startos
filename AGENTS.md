# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep `emulateMissing` at its default on the frontend and backend images.** They are published for x86_64 only, so `false` would drop the aarch64 build, which runs them emulated.
- **Mount only the node's `public` volume, never its `main`, and keep the `rpc.json` read `.const()`.** That read is what restarts the explorer on a chain switch: the old RPC binding stays resolvable, so the bridge address never signals it. Dial BCHD through its `rpc-plaintext` proxy, never its native TLS RPC, which the backend cannot speak. BCHN does not export its RPC host id, so `'rpc'` is a literal in `startos/utils.ts`.
- **Throw from `main` only for a chain the explorer cannot render.** Leave an unreachable node or indexer as a warning and an unset env var; the `.const()` reads heal it.
- **Remove a `backendCompatPatch` replacement once upstream makes it unnecessary rather than leaving it to no-op.** `node scripts/check-shims.mjs`, which the Check shims workflow runs, fails when any replacement no-ops against the pinned backend image.
