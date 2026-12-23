# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

**Start every task at the recipe index** — `../start-technologies/projects/start-sdk/docs/src/recipes.md`
(or <https://docs.start9.com/packaging/recipes.html>). It maps an intent ("prompt the user to create
admin credentials", "expose a web UI") to the constructs, the reference pages, and a named production
package to copy. Find the recipe before you read this package's neighbours: a package you reach by
grepping may be non-conformant, and the recipe outranks it.

Freshly scaffolded? Work the
[New Package Checklist](../start-technologies/projects/start-sdk/docs/src/new-package-checklist.md)
(or <https://docs.start9.com/packaging/new-package-checklist.html>) from top to bottom. It is a
guide page, not a file in this repo — read it, don't copy it in.

Keep `README.md` (technical reference for an AI support or administering agent) and
`instructions.md` (end-user docs) in sync with your changes. This file restates neither:
whoever changes the package has both, so it carries only what they don't — repo mechanics,
a change that looks right and is not, where the next thing gets added, a naming trap, a
build or test invocation particular to this repo.

**Fix a defect you spot rather than reporting it** — you have the package open and the
context to be sure. File **a GitHub issue on this repo** only when the call isn't yours to
make: you can't pin the cause down, two defensible fixes exist, or it's too large to ride on
the work in hand. An open issue is a report, not a queue — implement one when you're asked
to or when it's labelled `Approved`, then close it with `Closes #<n>`.

Don't record work in the repo instead: no `TODO.md`, no `NOTES.md`, no `PLAN.md`. What you
verified, tried, and decided belongs in the commit message and the PR body.

## This repo

- **Keep `emulateMissing` at its default on the frontend and backend images.** They are published for x86_64 only, so `false` would drop the aarch64 build, which runs them emulated.
- **Mount only the node's `public` volume, never its `main`, and keep the `rpc.json` read `.const()`.** That read is what restarts the explorer on a chain switch: the old RPC binding stays resolvable, so the bridge address never signals it. Dial BCHD through its `rpc-plaintext` proxy, never its native TLS RPC, which the backend cannot speak. BCHN does not export its RPC host id, so `'rpc'` is a literal in `startos/utils.ts`.
- **Knuth is wired like BCHN.** It publishes `rpc/rpc.json` on its `public` volume from 1.10.0:1, so `readNodeRpc` reads it unchanged; its RPC port moves per chain, and `startos/utils.ts` imports its `networkPorts` and `rpcInterfaceId`. The dependency tracks `BitcoinCash1/knuth-bch-startos#next`, because the tsconfig typechecks every dependency's `startos` tree and the Start9-Community copy is on an older SDK. Its task turns JSON-RPC on and sets the full database mode, using only Knuth's public autoconfig inputs.
- **Keep the stale-PID cleanup in the api daemon's command.** The backend refuses to start when the PID in its file belongs to a running node process, and a crash leaves that file behind.
- **Never throw from `main`.** A missing node or a chain the explorer cannot render returns a failing `node` check. Leave an unreachable node or indexer as a warning and an unset env var; the `.const()` reads heal it.
- **Remove a `backendCompatPatch` replacement once upstream makes it unnecessary rather than leaving it to no-op.** `node scripts/check-shims.mjs`, which the Check shims workflow runs, fails when any replacement no-ops against the pinned backend image.

## Repository conventions

This repo is the original the Start9-Community copy is imported from. Keep it a
near-replica of that copy: every difference must be one of those listed below.

- **Syncing with Start9-Community:** `git merge` their `master` into ours, never
  rebase or force-push. Take their side for packaging, layout, docs and CI;
  keep only the deliberate differences below.
- **Branches:** `master` is released — every push to it runs Tag and Release,
  and so does the upstream bot's dispatch after an auto-bump.
  `next` is kept on purpose: Start9's Sync Next workflow mirrors `master` into
  it, so do not delete it. The branch ruleset requires a pull request on
  `master` and `next`. Repository admins bypass it, and so do deploy keys.
  `scripts/auto-bump.sh` pushes the bump with the write deploy key
  `tag-and-release auto-bump` (`AUTO_BUMP_DEPLOY_KEY`). Naming
  `github-actions[bot]` on the ruleset does not let `GITHUB_TOKEN` through.
- **Versions:** `<upstream>:<revision>` in the single `startos/versions/current.ts`.
  Never change the upstream part by hand; a new upstream starts at `:0` (the
  auto-bump does this). The revision is bumped only when the maintainer
  decides — never for alignment, template, docs, CI or archive changes. `ALLOW_DOWNGRADE` stays `false` unless a
  release is known to be reversible.
- **`assets/` vs `archive/`:** `assets/` is packed into the s9pk as a whole, so
  it holds only `.gitkeep` unless the service reads a file at runtime.
  `archive/` holds reference material (`ABOUT.md`, logos, picture variants) and
  is not packed. Never delete anything in `archive/`.
- **What StartOS shows:** name from `title` in `startos/manifest/index.ts`,
  description and About text from `short`/`long` in `startos/manifest/i18n.ts`,
  Instructions tab from `instructions.md` (required), logo from `icon.png`.
- **Commit and PR hygiene:** no session links, `Co-Authored-By` trailers or
  "Generated with" footers in commit messages, PR descriptions or comments.
  The Session Link Guard workflow fails any PR or push that carries one.
  Commits are authored by the maintainer, and all repository text (code
  comments, docs, commit messages, PR text) is written in the maintainer's
  voice, without naming the tools used to produce it.
- **Toolchain:** always follow the latest Start9 tooling — the newest
  `@start9labs/start-sdk` on npm (pinned exactly, with the `overrides` entry),
  the newest `start-cli` release, and the latest `Start9Labs/hello-world-startos`
  template. Its boilerplate files (workflows, `Makefile`, `tsconfig.json`,
  `.gitignore`, `.dockerignore`, `CLAUDE.md`, `startos/index.ts`,
  `startos/sdk.ts`, `startos/i18n/index.ts`, `startos/versions/index.ts`) stay
  byte-identical to it unless a difference is listed below. When the template,
  SDK or CLI moves, update every package. Where the template and the
  Start9-Community copy disagree, the template wins.
- **Deliberate differences from Start9-Community:** newer upstream images, and the package's own `tagAndRelease.yml`: Melroy's release pipeline sends a `repository_dispatch` straight to it, and the one job runs `scripts/auto-bump.sh` (commits the bump to `master`), mirrors the images to GHCR, builds and publishes the GitHub release. The job installs the newest `start-cli` through `Start9Labs/start-technologies/.github/actions/setup-build-env@master` and signs with `.startos/build.key.pem`. The archived `start9labs/shared-workflows` action pins start-cli v0.4.0-beta.9, which packs x86_64 and then fails the emulated aarch64 images. Also `check-upstream.yml`, a daily guard that sends the same `upstream-release` dispatch when GHCR holds a newer release than the package or the packaged version has no release, and waits while a Tag and Release run is going; Knuth (`knuth-bch`) as a fourth node backend; `ALLOW_DOWNGRADE` in `current.ts`; `dependabot.yml`; `session-link-guard.yml`; `archive/` (including the dependency logos); the matching README/instructions notes. After an upstream bump, re-check the shims as `UPDATING.md` describes: the bump is committed straight to `master`, so no pull request runs the check, and a pattern that stops matching fails silently.
