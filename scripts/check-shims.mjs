#!/usr/bin/env node
// Verify that every backend patch in startos/shims.ts still matches the
// published backend image. Exits non-zero when a patch would silently no-op.
//
//   node scripts/check-shims.mjs [tag]
//
// The tag defaults to the backend image pinned in startos/manifest/index.ts.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(
  process.env.SHIMS_ROOT ??
    resolve(dirname(fileURLToPath(import.meta.url)), '..'),
)
const manifest = readFileSync(join(root, 'startos/manifest/index.ts'), 'utf8')
const tag =
  process.argv[2]?.replace(/^v/, '') ||
  manifest.match(/bch-explorer-backend:([0-9][0-9.]*)/)?.[1]
if (!tag) {
  console.error(
    'Usage: node scripts/check-shims.mjs [tag] (or pin the backend image in startos/manifest/index.ts)',
  )
  process.exit(1)
}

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

const dir = mkdtempSync(join(tmpdir(), 'bch-explorer-shims-'))
const patchFile = join(dir, 'backend-compat.js')
writeFileSync(patchFile, backendCompatPatch)
try {
  const image = `ghcr.io/bitcoincash1/bch-explorer-backend:${tag}`
  const result = spawnSync(
    'docker',
    [
      'run',
      '--rm',
      '--platform',
      'linux/amd64',
      '-v',
      `${patchFile}:/tmp/backend-compat.js:ro`,
      '--entrypoint',
      'node',
      image,
      '/tmp/backend-compat.js',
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
} finally {
  rmSync(dir, { recursive: true, force: true })
}
