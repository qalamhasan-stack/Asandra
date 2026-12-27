// node scripts/check-site-scroll.mjs http://127.0.0.1:3053/Asandra/v3/ [--all]
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:3000/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
const examples = [
  'index',
  'dr-asandra',
  'care-team',
  'approach',
  'women',
  'men',
  'longevity',
  'peptides',
  'journal',
  'journal-forms',
  'videos',
  'video-drdrew',
  'locations',
  'request',
]
const routes = process.argv.includes('--all')
  ? [...Object.keys(JSON.parse(readFileSync(new URL('../content/pages.json', import.meta.url)))), 'request']
  : examples

// Measure actual animations on the main content. The shared navigation and
// footer cannot mask a page with missing effects. Leave native scrolling intact.
async function checkMotion(main) {
  await document.fonts.ready
  const frame = () => new Promise(requestAnimationFrame)
  const animations = main
    .getAnimations({ subtree: true })
    .filter((a) => a.animationName?.startsWith('v3-') && a.timeline instanceof ScrollTimeline)
  if (!animations.length) throw Error('No Version 3 scroll animations in main')
  const max = document.documentElement.scrollHeight - innerHeight
  if (max <= 0) return 'fits viewport'

  async function sample(top) {
    scrollTo({ top, behavior: 'instant' })
    await frame()
    await frame()
    if (document.documentElement.scrollWidth > innerWidth + 1) throw Error('Horizontal overflow')
    return animations.map((a) => a.effect.getComputedTiming().progress)
  }

  let previous = await sample(0)
  let lastY = scrollY
  // Sample through the opening, then the first content below the fold.
  for (const distance of [0.25, 0.6, 1, 1.5, 2, 2.5, 3, 4]) {
    const next = await sample(Math.min(max, distance * innerHeight))
    const index = next.findIndex(
      (p, i) => p != null && previous[i] != null && Math.abs(p - previous[i]) > 0.01,
    )
    if (index >= 0) {
      const reverse = await sample(lastY)
      const name = animations[index].animationName
      if (reverse[index] == null || Math.abs(reverse[index] - previous[index]) > 0.005)
        throw Error(name + ' did not return to its previous position')
      return name
    }
    if (scrollY >= max - 1) break
    previous = next
    lastY = scrollY
  }
  throw Error('No motion while scrolling the opening or first sections')
}

async function check(browser, viewport) {
  const mobile = viewport.width < 760
  const page = await browser.newPage({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const main = page.locator('main')
  const effects = new Set()
  try {
    for (const slug of routes) {
      const url = new URL(slug === 'index' ? './' : slug + '/', site)
      try {
        const response = await page.goto(url.href)
        assert.ok(response?.ok(), 'Unable to load page')
        await page.locator('.signature').waitFor({ state: 'detached' })
        effects.add(await main.evaluate(checkMotion))
        await page.emulateMedia({ reducedMotion: 'reduce' })
        const remaining = await page.evaluate(() =>
          document
            .getAnimations()
            .filter((a) => a.timeline instanceof ScrollTimeline)
            .map((a) => a.animationName),
        )
        assert.deepEqual(remaining, [], 'Scroll animations active with reduced motion')
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        assert.deepEqual(errors, [])
      } catch (error) {
        throw new Error(viewport.width + 'px at ' + url.href, { cause: error })
      }
    }
    console.log(viewport.width + 'px passed ' + routes.length + ' pages, reversal and reduced motion', [
      ...effects,
    ])
  } finally {
    await page.close()
  }
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  await check(browser, { width: 1440, height: 900 })
  await check(browser, { width: 390, height: 844 })
} finally {
  await browser.close()
}
