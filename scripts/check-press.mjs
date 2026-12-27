// node scripts/check-press.mjs http://127.0.0.1:3053/Asandra/v3/
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:3000/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
const interviews = ['drdrew', 'newsnation', 'thedoctors', 'dailymail', 'livingwell'].map(
  (slug) => new URL('video-' + slug, site).href,
)

async function check(browser, viewport) {
  const mobile = viewport.width < 760
  const page = await browser.newPage({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'no-preference',
  })
  const strip = page.locator('.practice-press')
  const groups = strip.locator('.press-track .press-group')
  const center = () => strip.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const park = () => page.mouse.move(1, 1)
  const button = (name) => strip.getByRole('button', { name, exact: true })

  // Measure the logos themselves. A running animation with a stationary or
  // clipped strip shouldn't pass. Keep the label still throughout the sample.
  const motion = async (moving) => {
    const [travel, drift] = await strip.evaluate(async (el) => {
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const x = (selector) => el.querySelector(selector).getBoundingClientRect().x
      const left = x('img')
      const label = x('.practice-label')
      const start = performance.now()
      while (performance.now() - start < 250) await new Promise(requestAnimationFrame)
      return [Math.abs(x('img') - left), Math.abs(x('.practice-label') - label)]
    })
    assert.ok(drift < 1, 'Featured in label moved')
    assert.ok(moving ? travel > 1 : travel < 0.5, 'Unexpected logo travel in pixels: ' + travel)
  }

  const staticLinks = async () => {
    await center()
    await motion(false)
    const visible = await groups
      .first()
      .locator('a')
      .evaluateAll((links) =>
        links.every((link) => {
          const r = link.getBoundingClientRect()
          return (
            r.width > 0 && link.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          )
        }),
      )
    assert.ok(visible, 'A static logo is clipped or obscured')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }

  try {
    assert.ok((await page.goto(site.href))?.ok())
    await page.locator('.signature').waitFor({ state: 'detached' })
    await park()
    await center()
    await strip.evaluate(async (el) => {
      await document.fonts.ready
      await Promise.all([...el.querySelectorAll('img')].map((img) => img.decode()))
    })
    assert.equal(await strip.locator('.practice-label').textContent(), 'Featured in')
    assert.equal(await groups.count(), 3)
    for (const group of await groups.all()) {
      const urls = await group
        .locator('a')
        .evaluateAll((links) => links.map((a) => a.href.replace(/\/$/, '')))
      assert.deepEqual(urls, interviews)
    }
    for (const copy of (await groups.all()).slice(1)) {
      assert.equal(await copy.getAttribute('aria-hidden'), 'true')
      assert.equal(await copy.locator('a[tabindex="-1"]').count(), 5)
    }
    assert.equal(await strip.getByRole('link').count(), 5)
    await motion(true)

    // Compare corresponding logos across an iteration boundary without
    // waiting a whole cycle or relying on the chosen speed.
    const seam = await strip.evaluate((el) => {
      const glide = el.getAnimations({ subtree: true }).find((a) => a.animationName === 'press-glide')
      const { duration, iterations } = glide.effect.getTiming()
      if (iterations !== Infinity) throw Error('Expected continuous logo motion')
      const time = glide.currentTime
      const x = () => [...el.querySelectorAll('.press-group img')].map((im) => im.getBoundingClientRect().x)
      glide.currentTime = 0
      const start = x()
      glide.currentTime = duration - 1
      const end = x()
      glide.currentTime = time
      return Math.max(...start.slice(0, 5).map((left, i) => Math.abs(end[i + 5] - left)))
    })
    assert.ok(seam < 1, 'Loop jumps by ' + seam + 'px')

    if (!mobile) {
      // Moving links never become stable enough for locator.hover().
      const point = await strip.locator('a').evaluateAll((links) => {
        for (const link of links) {
          const r = link.getBoundingClientRect()
          const x = r.x + r.width / 2
          const y = r.y + r.height / 2
          if (link.contains(document.elementFromPoint(x, y))) return { x, y }
        }
      })
      assert.ok(point)
      await page.mouse.move(point.x, point.y)
      await motion(false)
      await park()
      await motion(true)
    }
    await button('Pause logo animation').click()
    await button('Play logo animation').waitFor()
    await park()
    await motion(false)
    await button('Play logo animation').click()
    await park()
    await motion(true)

    if (!mobile) {
      await page.keyboard.press('Tab')
      await groups.first().locator('a').first().focus()
      await staticLinks()
      await page.evaluate(() => document.activeElement.blur())
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await staticLinks()
    console.log(viewport.width + 'px passed press motion, links, pause and reduced motion')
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
