/**
 * Smoke-test the static site like a project on GitHub Pages.
 * Usage: node scripts/check-export.mjs [out-directory]
 * Requires Google Chrome. No deployment, external links, or form submissions.
 */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { once } from 'node:events'

const root = resolve(process.argv[2] ?? 'out')
const prefix = '/Asandra/'
const pages = JSON.parse(await readFile(new URL('../content/pages.json', import.meta.url), 'utf8'))
const studio = JSON.parse(await readFile(new URL('../content/studio.json', import.meta.url), 'utf8'))
const coast = JSON.parse(await readFile(new URL('../content/journey.json', import.meta.url), 'utf8'))
const details = JSON.parse(await readFile(new URL('../content/details.json', import.meta.url), 'utf8'))
const { stops } = coast
const routes = Object.keys(pages)
  .concat('request')
  .map((slug) => prefix + (slug === 'index' ? '' : slug))
assert.equal(routes.length, 52)
const files = new Set(
  (await readdir(root, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile())
    .map((e) => relative(root, join(e.parentPath, e.name)).replaceAll('\\', '/')),
)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
}

function fileFor(pathname) {
  if (!pathname.startsWith(prefix)) return
  const file = decodeURIComponent(pathname.slice(prefix.length))
  const candidates =
    file && !file.endsWith('/') ? [file, file + '.html', file + '/index.html'] : [file + 'index.html']
  return candidates.find((name) => files.has(name))
}
for (const path of routes) assert(fileFor(path), 'Missing exported page ' + path)
// Tiles are requested by the client as the camera moves, so the HTML crawl
// alone would miss a broken group of frames or a missing mobile rendition.
const journey = prefix + 'journey/'
const focus = prefix + 'focus/'
assert.deepEqual(
  details.map((shot) => shot.frame),
  [...stops, ...studio.stops.slice(1).map((frame) => frame + coast.count - 1)],
)
for (const { small, full, thumbnail } of details) {
  for (const file of [small, full, thumbnail]) assert.ok(fileFor(focus + file), 'Missing film detail ' + file)
}
for (const { stem, count } of [coast, studio])
  for (const size of [752, 1504]) {
    for (let i = 0; i < Math.ceil(count / 4); i++) {
      const tile = journey + stem + '-' + size + '-' + i + '.webp'
      assert.ok(fileFor(tile), 'Missing camera tile ' + tile)
    }
  }

// No rewrite to the home page. Missing assets and incorrectly rooted URLs must 404.
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const file = fileFor(url.pathname)
  if (!file) return res.writeHead(404).end()
  if (file.endsWith('/index.html') && !url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) {
    return res.writeHead(301, { Location: url.pathname + '/' + url.search }).end()
  }
  res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream')
  createReadStream(join(root, file)).pipe(res)
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const errors = new Set()
const ids = new Map()
const references = new Set()
const pending = [...routes]

async function inspect(context) {
  const page = await context.newPage()
  while (pending.length) {
    const route = pending.shift()
    await page.goto(route)
    const result = await page.evaluate(async () => {
      await document.fonts.ready
      const failed = []
      await Promise.all(
        Array.from(document.images, async (img) => {
          img.loading = 'eager'
          try {
            await img.decode()
          } catch {
            failed.push(img.currentSrc || img.src)
          }
        }),
      )
      const refs = []
      for (const el of document.querySelectorAll('a[href],link[href],script[src],img,source,video')) {
        const candidates = (el.getAttribute('srcset') || el.getAttribute('imagesrcset') || '')
          .split(',')
          .map((s) => s.trim().split(/\s+/)[0])
        for (const value of [
          el.getAttribute('src'),
          el.getAttribute('href'),
          el.getAttribute('poster'),
          ...candidates,
        ]) {
          if (value) refs.push(new URL(value, document.baseURI).href)
        }
      }
      return {
        failed,
        refs,
        headings: document.querySelectorAll('main h1').length,
        ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
      }
    })
    if (result.headings !== 1) errors.add('Expected one heading on ' + route)
    ids.set(route, new Set(result.ids))
    for (const url of result.failed) errors.add('Image decode failed on ' + route + ' ' + url)
    for (const url of result.refs) references.add(url)
  }
  await page.close()
}

async function interact(context) {
  const page = await context.newPage()
  const tiles = []
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname
    if (/\/journey\/.*\.webp$/.test(path)) tiles.push(path)
  })
  await page.goto(prefix)
  await page.waitForSelector('.page-index[data-motion]', { state: 'attached' })
  const wheel = Math.round(page.viewportSize().height * 0.85)
  await page.mouse.wheel(0, wheel)
  await page.waitForSelector('.stage[data-scene="1"] #visit:not([inert])')
  await page.locator('.cinemascope canvas[data-frame="' + stops[1] + '"]').waitFor()
  assert.ok(tiles.length && tiles.every((path) => path.startsWith(journey)), 'Load frames under ' + journey)
  await page.mouse.wheel(0, -wheel)
  await page.waitForSelector('.intro:not([inert])')
  await page.locator('.cinemascope canvas[data-frame="0"]').waitFor()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page
    .getByRole('navigation', { name: 'Main menu' })
    .getByRole('link', { name: 'Journal', exact: true })
    .click()
  await page.waitForURL(/\/Asandra\/journal\/?$/)
  await page.locator('#jq').fill('normal labs')
  await page.getByRole('region', { name: 'Search results' }).locator('a[href$="#faq-2"]').first().click()
  await page.waitForURL(/\/Asandra\/longevity-diagnostics\/?#faq-2$/)
  await page.waitForSelector('#faq-2[open]')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(prefix)
  const stills = page.locator('.stage[data-stacked] .path-still img')
  await stills.first().waitFor()
  const paths = await stills.evaluateAll((images) =>
    Promise.all(
      images.map(async (img) => {
        img.loading = 'eager'
        await img.decode()
        return new URL(img.currentSrc).pathname
      }),
    ),
  )
  // One still per main chapter, including individual office views.
  assert.equal(new Set(paths).size, 13)
  for (const path of paths) {
    assert.ok(path.startsWith(focus) && path.endsWith('.webp') && fileFor(path), 'Missing still ' + path)
  }
  await page.close()
  console.log('Camera travel, reverse scroll, reduced-motion stills, navigation and Journal FAQ passed.')
}
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const context = await browser.newContext({
    baseURL: origin,
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  context.setDefaultTimeout(10000)
  context.on('page', (p) => p.on('pageerror', (e) => errors.add(p.url() + ' ' + e.message)))
  context.on('response', (r) => {
    if (r.status() >= 400) errors.add(r.status() + ' ' + r.url())
  })
  context.on('request', (r) => {
    const pathname = new URL(r.url()).pathname
    if (/\.(mp4|webm)$/i.test(pathname)) errors.add('Unexpected video download ' + r.url())
  })
  await Promise.all([inspect(context), inspect(context), inspect(context)])
  // Include fonts and background images from media queries that did not match.
  for (const file of files) {
    if (!file.endsWith('.css')) continue
    const css = await readFile(join(root, file), 'utf8')
    for (const [, value] of css.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
      if (!value.startsWith('data:') && !value.startsWith('#'))
        references.add(new URL(value, origin + prefix + file).href)
    }
  }
  for (const href of references) {
    const url = new URL(href)
    if (url.origin !== origin) continue
    const route = url.pathname === prefix ? prefix : url.pathname.replace(/\/$/, '')
    if (!fileFor(url.pathname)) errors.add('Missing export ' + href)
    else if (url.hash && ids.has(route) && !ids.get(route).has(decodeURIComponent(url.hash.slice(1))))
      errors.add('Missing anchor ' + href)
  }
  assert.deepEqual([...errors], [])
  await interact(context)
  assert.deepEqual([...errors], [])
  console.log(
    'Verified ' +
      ids.size +
      ' pages at ' +
      prefix +
      ' and ' +
      references.size +
      ' unique URLs. No automatic video downloads.',
  )
} finally {
  await browser?.close()
  server.closeAllConnections()
  server.close()
}
