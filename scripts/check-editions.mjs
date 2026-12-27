/** Verify a combined Pages export with Chrome. Usage: node scripts/check-editions.mjs [out-directory] */
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createReadStream } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, relative, resolve } from 'node:path'
import { load } from 'cheerio'
import { chromium } from 'playwright-core'

const root = resolve(process.argv[2] ?? 'out')
const prefix = '/Asandra/'
const versions = ['v1', 'v2', 'v3']
const pages = JSON.parse(await readFile(new URL('../content/pages.json', import.meta.url), 'utf8'))
const routes = Object.keys(pages)
  .concat('request')
  .map((slug) => (slug === 'index' ? '' : slug + '/'))
const files = new Set(
  (await readdir(root, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)).replaceAll('\\', '/')),
)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.txt': 'text/plain',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

function fileFor(path) {
  if (!path.startsWith(prefix)) return
  const name = decodeURIComponent(path.slice(prefix.length))
  return [name, name + '.html', name.replace(/\/$/, '') + '/index.html'].find((file) => files.has(file))
}

// Serve only real files from the export. Do not mask bad links with a homepage fallback.
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const file = fileFor(url.pathname)
  if (!file) return res.writeHead(404).end()
  if (file.endsWith('/index.html') && !url.pathname.endsWith('/') && !url.pathname.endsWith('.html'))
    return res.writeHead(301, { Location: url.pathname + '/' + url.search }).end()
  res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream')
  createReadStream(join(root, file)).pipe(res)
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const errors = new Set()

async function checkExport(version) {
  const base = prefix + version + '/'
  const ids = new Map()
  const targets = new Map()
  function reference(value, from) {
    if (!value) return
    const url = new URL(value, origin + from)
    if (url.origin !== origin) return
    if (!url.pathname.startsWith(base)) errors.add(from + ' points outside its version to ' + value)
    else targets.set(url.pathname + url.hash, from)
  }
  function cssURLs(style, from) {
    for (const [, value] of style.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
      if (!value.startsWith('#')) reference(value, from)
    }
  }
  // Check every route, including assets for breakpoints absent from the browser samples.
  for (const route of routes) {
    const path = base + route
    const file = fileFor(path)
    assert.ok(file, 'Missing route ' + path)
    const $ = load(await readFile(join(root, file), 'utf8'))
    ids.set(
      file,
      new Set(
        $('[id]')
          .map((_, el) => el.attribs.id)
          .get(),
      ),
    )
    $('[href], [src], [srcset], [imagesrcset], [poster], [style]').each((_, el) => {
      const attrs = el.attribs
      for (const key of ['src', 'href', 'poster']) reference(attrs[key], path)
      for (const value of (attrs.srcset || attrs.imagesrcset || '').split(','))
        reference(value.trim().split(/\s+/)[0], path)
      if (attrs.style) cssURLs(attrs.style, path)
    })
  }
  for (const file of files) {
    if (file.startsWith(version + '/') && file.endsWith('.css'))
      cssURLs(await readFile(join(root, file), 'utf8'), prefix + file)
  }
  for (const [target, from] of targets) {
    const url = new URL(target, origin)
    const file = fileFor(url.pathname)
    if (!file) errors.add(from + ' links to missing file ' + target)
    else if (url.hash && ids.has(file) && !ids.get(file).has(decodeURIComponent(url.hash.slice(1))))
      errors.add(from + ' links to missing anchor ' + target)
  }
  console.log(version, routes.length, 'routes and', targets.size, 'local targets checked')
}

async function inspect(page, path) {
  await page.waitForURL((url) => url.pathname === path)
  await page.locator('main h1').first().waitFor()
  const report = await page.evaluate(async () => {
    await document.fonts.ready
    const failed = []
    await Promise.all(
      Array.from(document.images, async (image) => {
        image.loading = 'eager'
        try {
          await image.decode()
        } catch {
          failed.push(image.currentSrc || image.src)
        }
      }),
    )
    return {
      failed,
      images: document.querySelectorAll('main img').length,
      width: document.documentElement.scrollWidth,
      content: document.querySelector('main').innerText.trim(),
    }
  })
  assert.deepEqual(report.failed, [], path + ' has broken images ' + report.failed.join(', '))
  const { width } = page.viewportSize()
  assert.ok(report.width <= width + 1, path + ' overflows ' + width + 'px at ' + report.width + 'px')
  assert.ok(report.content, 'Empty main content at ' + path)
  return report
}

async function checkBrowser(browser, version, viewport) {
  const base = prefix + version + '/'
  const page = await browser.newPage({ baseURL: origin, viewport, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (error) => errors.add(page.url() + ' ' + error.message))
  page.on('request', (req) => {
    const url = new URL(req.url())
    if (url.origin === origin && !url.pathname.startsWith(base))
      errors.add(version + ' requested an asset outside its version ' + req.url())
  })
  page.on('response', (res) => {
    if (res.status() >= 400) errors.add(res.status() + ' ' + res.url())
  })
  page.on('requestfailed', (req) => {
    const reason = req.failure()?.errorText
    if (reason !== 'net::ERR_ABORTED') errors.add(reason + ' ' + req.url())
  })
  await page.goto(base)
  const home = await inspect(page, base)
  assert.ok(home.images > 0, 'Missing homepage imagery at ' + base)
  const contact = base + 'request/'
  await page
    .locator('a[href^="' + contact + '"]:visible')
    .first()
    .click()
  await inspect(page, contact)
  await page.locator('main a[href^="tel:"]').first().waitFor()
  for (const slug of ['dr-asandra/', 'journal/']) {
    await page.goto(base + slug)
    await inspect(page, base + slug)
  }
  await page.close()
  return home.content
}

let browser
try {
  for (const version of versions) await checkExport(version)
  assert.deepEqual([...errors], [])
  browser = await chromium.launch({ channel: 'chrome' })
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const homes = new Set()
    for (const version of versions) homes.add(await checkBrowser(browser, version, viewport))
    assert.equal(
      homes.size,
      versions.length,
      'Expected three distinct homepage experiences at ' + viewport.width,
    )
    assert.deepEqual([...errors], [])
    console.log(
      viewport.width + 'px passed all editions, images, consultations, physician pages and journals',
    )
  }
} finally {
  await browser?.close()
  server.closeAllConnections()
  server.close()
}
