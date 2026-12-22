#!/usr/bin/env node
// Exits non-zero when any backendCompatPatch replacement in startos/shims.ts
// no-ops against the backend image.
//
//   node scripts/check-shims.mjs [tag]
//
// The image defaults to the backend pin in startos/manifest/index.ts; a tag
// replaces only its tag. SHIMS_ROOT selects the checkout to read.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(
  process.env.SHIMS_ROOT ??
    resolve(dirname(fileURLToPath(import.meta.url)), '..'),
)
const manifest = readFileSync(join(root, 'startos/manifest/index.ts'), 'utf8')
const pin = manifest.match(/([\w./-]+\/bch-explorer-backend):([\w.-]+)/)
if (!pin) {
  console.error('startos/manifest/index.ts does not pin the backend image')
  process.exit(1)
}
const image = `${pin[1]}:${process.argv[2]?.replace(/^v/, '') || pin[2]}`

const { backendCompatPatch } = await import(
  pathToFileURL(join(root, 'startos/shims.ts')).href
)
if (typeof backendCompatPatch !== 'string' || !backendCompatPatch.length) {
  console.error('startos/shims.ts does not export backendCompatPatch')
  process.exit(1)
}
const expectedPatches = (backendCompatPatch.match(/\bp\('/g) ?? []).length
if (expectedPatches === 0) {
  console.error('backendCompatPatch contains no p(...) replacements')
  process.exit(1)
}

// Mirrors main.ts, which runs the patch with `node -e`.
const result = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--platform',
    'linux/amd64',
    '--entrypoint',
    'node',
    image,
    '-e',
    backendCompatPatch,
  ],
  { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
)
if (result.error) {
  console.error(`Could not run docker for ${image}: ${result.error.message}`)
  process.exit(1)
}
const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`
if (result.status !== 0) {
  console.error(output.trim())
  console.error(`docker run ${image} exited with status ${result.status}`)
  process.exit(1)
}

const patched = (output.match(/\[compat-shim\] patched /g) ?? []).length
const noops = output
  .split('\n')
  .filter((line) => line.includes('[compat-shim] no-op'))
const installed = output.includes(
  '[compat-shim] compat-shim installed (cashaddr+mempool)',
)
if (noops.length || !installed || patched !== expectedPatches) {
  console.error(
    `Shim check failed for ${image}: ${patched}/${expectedPatches} backend patches matched`,
  )
  for (const line of noops) console.error(`  ${line}`)
  if (!installed) {
    console.error('  cashaddr/mempool shim was not installed')
  }
  process.exit(1)
}
console.log(
  `Shim check passed for ${image}: ${patched}/${expectedPatches} backend patches matched`,
)
