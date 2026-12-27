// Run from a full checkout after npm ci. Each Next build must know its own
// base path before compilation, including for the router and media URLs.
import { execFileSync } from 'node:child_process'
import { constants, cpSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'

const snapshots = {
  v1: '3f22ba0aff2e1e57bf60d919a50fe4928b72ca0e', // Original, matched against Version one.zip
  v2: 'ed76982a23bdcd53a74ed53f65e99e7d8e968374', // Last full-screen cinematic edit
}
const copy = { recursive: true, mode: constants.COPYFILE_FICLONE, verbatimSymlinks: true }

for (const [edition, commit] of Object.entries(snapshots)) {
  const root = resolve('scratch/editions', edition)
  mkdirSync(root, { recursive: true })
  const output = join(root, 'out')
  const temp = mkdtempSync(join(root, 'build-'))
  try {
    const archive = join(temp, 'source.tar')
    execFileSync('git', ['archive', '--format=tar', '--output=' + archive, commit])
    execFileSync('tar', ['-xf', archive, '-C', temp])

    // Both snapshots use the same dependency lock. Turbopack requires
    // dependencies inside its project root. Reuse only fingerprinted encodes.
    cpSync('node_modules', join(temp, 'node_modules'), copy)
    const media = join(output, 'media')
    if (existsSync(media)) cpSync(media, join(temp, 'public/media'), copy)
    execFileSync('npm', ['run', 'build'], {
      cwd: temp,
      stdio: 'inherit',
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: '1',
        NEXT_PUBLIC_STATIC_EXPORT: '1',
        NEXT_PUBLIC_BASE_PATH: '/Asandra/' + edition,
      },
    })
    if (existsSync(output)) renameSync(output, join(temp, 'previous'))
    renameSync(join(temp, 'out'), output)
    console.log(edition, commit, output)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}
