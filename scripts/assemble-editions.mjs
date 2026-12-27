import {
  constants,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'

const prior = 'scratch/editions'
for (const [version, path] of [
  ['v1', prior + '/v1/out'],
  ['v2', prior + '/v2/out'],
  ['v3', 'out'],
]) {
  if (!readFileSync(join(path, 'index.html'), 'utf8').includes('/Asandra/' + version + '/_next/')) {
    throw Error('Missing or incorrectly prefixed export for ' + version + '. Run npm run build:pages.')
  }
}

// Next emits v3 at the root. Skip the cinematic assets copied by Next from public/.
const generated = mkdtempSync(join(prior, 'generated-'))
renameSync('out', join(generated, 'v3'))
mkdirSync('out/v3', { recursive: true })
for (const file of readdirSync(join(generated, 'v3'))) {
  if (['journey', 'focus'].includes(file)) continue
  renameSync(join(generated, 'v3', file), join('out/v3', file))
}
rmSync(generated, { recursive: true })
for (const version of ['v1', 'v2']) {
  cpSync(join(prior, version, 'out'), join('out', version), {
    recursive: true,
    mode: constants.COPYFILE_FICLONE,
  })
}
writeFileSync('out/.nojekyll', '')

// Keep the previously shared cinematic site and its deep links working.
for (const entry of readdirSync('out/v2', { recursive: true })) {
  if (!/^(?:[a-z0-9-]+\/)?index\.html$/.test(entry) || entry === '404/index.html') continue
  const slug = entry.slice(0, -'index.html'.length)
  const target = '/Asandra/v2/' + slug
  mkdirSync(join('out', slug), { recursive: true })
  writeFileSync(
    join('out', entry),
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>AsandraMD</title>
<script>location.replace('${target}'+location.search+location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
</head><body><a href="${target}">Continue to AsandraMD</a></body></html>\n`,
  )
}
console.log('Prepared out/v1, out/v2 and out/v3 with legacy links to v2.')
