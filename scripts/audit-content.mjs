/**
 * Compare the original site's copy and reference links with a Next build or server.
 *   node scripts/audit-content.mjs                            # after npm run build
 *   node scripts/audit-content.mjs http://localhost:3000      # running app
 *   node scripts/audit-content.mjs out path/to/original-html # two local exports
 *
 * Use the crawl in scratch/original if present, otherwise read the public source.
 * This checks server-rendered content, including closed details, not CSS visibility.
 * It ignores layout whitespace, decorative arrows and repeated labels on one page.
 */
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { load } from 'cheerio'

const site = 'https://asandramd-website.pages.dev'
const target = process.argv[2] || '.next/server/app'
const original = process.argv[3] || (existsSync('scratch/original/index.html') ? 'scratch/original' : site)
const routes = new Set(['/'])
const pages = new Map()
const errors = new Map()
let checked = 0
let referenceCount = 0

function report(route, message) {
  if (!errors.has(message)) errors.set(message, new Set())
  errors.get(message).add(route)
}

async function readPage(base, route) {
  if (/^https?:/.test(base)) {
    const response = await fetch(new URL(route, base), { signal: AbortSignal.timeout(60000) })
    if (!response.ok) throw new Error(`${response.status} ${response.url}`)
    return response.text()
  }
  const slug = route.slice(1) || 'index'
  const path = join(base, slug + '.html')
  return readFile(existsSync(path) ? path : join(base, slug, 'index.html'), 'utf8')
}

function parse(html, route) {
  const $ = load(html)
  // Next's hydration scripts also contain the copy. Only inspect document content.
  $('script, style, noscript, template, svg').remove()
  const links = $('a[href]')
    .toArray()
    .map((a) => new URL(a.attribs.href, site + route))
  return {
    $,
    links,
    ids: new Set(
      $('[id]')
        .toArray()
        .map((node) => node.attribs.id),
    ),
    refs: new Set(
      links.filter((link) => link.protocol === 'https:' && link.origin !== site).map((link) => link.href),
    ),
  }
}

function normalize(text) {
  return text.replace(/[↑←→]/gu, '').replace(/\s+/gu, ' ').trim()
}

// Preserve continuous passages including the emphasis inside a sentence.
function sourceCopy($) {
  $('br').replaceWith(' ')
  $('[aria-hidden="true"]').remove()
  const text = new Set()
  function add(value) {
    const clean = normalize(value)
    if (/[\p{L}\p{N}]/u.test(clean)) text.add(clean)
  }
  $('body *').each((_, node) => {
    const el = $(node)
    if (
      el.is('p,h1,h2,h3,h4,li,summary,blockquote,figcaption,label,td,th') &&
      !el.children('div,p,h1,h2,h3,h4,ul,ol').length
    ) {
      add(el.text())
    }
    for (const child of el.contents()) {
      if (child.type === 'text') add(child.data)
    }
    if (node.attribs['data-vlen']) add(node.attribs['data-vlen'])
  })
  return text
}

function checkCopy(route, source, destination) {
  const $ = destination.$
  $('br').replaceWith(' ')
  const labels = $('img[alt], [aria-label], [placeholder], [data-vlen]')
    .toArray()
    .flatMap((node) => ['alt', 'aria-label', 'placeholder', 'data-vlen'].map((name) => node.attribs[name]))
    .filter(Boolean)
  // Both space-delimited and joined text cover layout differences in inline elements.
  const nodes = $('body *')
    .contents()
    .toArray()
    .filter((n) => n.type === 'text')
    .map((n) => n.data)
  const visible = normalize(nodes.join(' ') + ' ' + labels.join(' '))
  const inline = normalize($('body').text())
  for (const line of sourceCopy(source.$)) {
    checked++
    if (!visible.includes(line) && !inline.includes(line)) report(route, `Check text: ${line}`)
  }
  for (const url of source.refs) {
    referenceCount++
    if (!destination.refs.has(url)) report(route, `Missing reference: ${url}`)
  }
}

if (!/^https?:/.test(target) && !existsSync(target)) {
  throw new Error(
    `No build in ${target}. Run npm run build or pass a local server URL as the first argument.`,
  )
}
for (const route of routes) {
  const source = parse(await readPage(original, route), route)
  for (const url of source.links) {
    if (url.origin === site && /^\/[a-z0-9-]+$/.test(url.pathname)) routes.add(url.pathname)
  }
  try {
    const destination = parse(await readPage(target, route), route)
    pages.set(route, destination)
    checkCopy(route, source, destination)
  } catch (error) {
    report(route, error.message)
  }
}
if (routes.size !== 52) report('/', `Expected 52 original routes, found ${routes.size}.`)

const linked = new Set(['/'])
for (const [route, { links }] of pages) {
  for (const { origin, pathname, hash } of links) {
    if (origin !== site) continue
    const path = pathname.replace(/^\/Asandra(?=\/|$)/, '').replace(/\/$/, '') || '/'
    if (/\.[a-z0-9]+$/i.test(path)) continue
    linked.add(path)
    if (!pages.has(path)) report(route, `Unknown local destination: ${path}`)
    else if (hash && !pages.get(path).ids.has(decodeURIComponent(hash.slice(1)))) {
      report(route, `Broken anchor: ${path}${hash}`)
    }
  }
}
for (const route of routes) if (!linked.has(route)) report(route, 'No incoming links')
for (const [message, paths] of errors) {
  console.error(paths.size === routes.size ? '[every page]' : [...paths].join(', '), message)
}
console.log(
  `${pages.size}/${routes.size} pages, ${checked} copy checks, ${referenceCount} source links, ${errors.size} distinct issues.`,
)
process.exitCode = errors.size ? 1 : 0
