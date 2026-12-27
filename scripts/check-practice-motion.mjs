// node scripts/check-practice-motion.mjs http://127.0.0.1:3053/Asandra/v3/
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:3000/')
if (!site.pathname.endsWith('/')) site.pathname += '/'

// Sample layout, not pixels, since the film itself keeps playing. Allow the
// pointer easing to settle without depending on a particular refresh rate.
async function pose(page) {
  return page.evaluate(async () => {
    const hero = document.querySelector('.practice-hero')
    const video = hero.querySelector('.hero-video')
    const copy = hero.querySelector('.practice-opening')
    const title = copy.querySelector('h1')
    const sample = (el) => {
      const rect = el.getBoundingClientRect()
      return [rect.x, rect.y, rect.width, rect.height, Number(getComputedStyle(el).opacity) * 100]
    }
    let last = []
    let stable = 0
    const start = performance.now()
    while (performance.now() - start < 4000) {
      await new Promise(requestAnimationFrame)
      const film = sample(video)
      const text = [...sample(copy), ...sample(title)]
      const frame = [scrollY, ...film, ...text]
      stable = frame.every((v, i) => Math.abs(v - last[i]) < 0.02) ? stable + 1 : 0
      if (stable >= 4) return { film, text, top: hero.getBoundingClientRect().top, y: scrollY }
      last = frame
    }
    throw Error('Hero motion did not settle when input stopped')
  })
}

const delta = (a, b) => Math.max(...a.map((value, i) => Math.abs(value - b[i])))
const jump = (page, top) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)

async function check(browser, viewport, reduced) {
  const { width, height } = viewport
  const mobile = width < 760
  const page = await browser.newPage({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(20000)
  try {
    const response = await page.goto(site.href)
    assert.ok(response?.ok(), 'Unable to open ' + site.href)
    await page.locator('.practice-hero h1').waitFor()
    await page.locator('.signature').waitFor({ state: 'detached' })
    await page.evaluate(() => document.fonts.ready)

    if (!mobile) {
      await page.mouse.move(width * 0.1, height / 2)
      const left = await pose(page)
      await page.mouse.move(width * 0.9, height / 2)
      const right = await pose(page)
      const travel = Math.abs(left.film[0] - right.film[0])
      assert.ok(reduced ? travel < 1 : travel > 2, 'Unexpected pointer displacement: ' + travel)
      await page.mouse.move(width / 2, height / 2)
    }

    const start = await pose(page)
    const step = Math.round(height * 0.24)
    if (mobile) await jump(page, step)
    else await page.mouse.wheel(0, step)
    await page.waitForFunction(() => scrollY > 0)
    const forward = await pose(page)
    if (reduced) {
      assert.ok(Math.abs(forward.top + forward.y) < 1, 'Reduced motion should scroll normally')
      const extra = await page.evaluate(() => {
        const hero = document.querySelector('.practice-hero')
        const stage = hero.closest('.practice-stage') ?? hero
        return stage.offsetHeight - hero.offsetHeight
      })
      assert.ok(extra <= 1, 'Reduced motion left empty space after the film')
    } else {
      assert.ok(Math.abs(forward.top) < 1, 'The opening should stay pinned during the first move')
      assert.ok(delta(start.film, forward.film) > 2, 'Scroll did not move the film')
      assert.ok(delta(start.text, forward.text) > 1, 'Scroll did not move or fade the introduction')

      // Approach the same position from the opposite direction.
      await jump(page, height)
      await pose(page)
      await jump(page, forward.y)
      const reverse = await pose(page)
      assert.ok(delta(forward.film, reverse.film) < 1, 'Film framing depends on scroll direction')
      assert.ok(delta(forward.text, reverse.text) < 1, 'Intro depends on scroll direction')
    }

    if (!mobile) {
      await page.keyboard.press('End')
      await page.waitForFunction(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
      // Wait for native End scrolling to finish before reversing it.
      await pose(page)
      await page.keyboard.press('Home')
      await page.waitForFunction(() => scrollY === 0)
    } else await jump(page, 0)
    const returned = await pose(page)
    assert.ok(delta(start.film, returned.film) < 1, 'Returning to the top should restore the film')
    assert.ok(delta(start.text, returned.text) < 1, 'Returning to the top should restore the introduction')

    const explore = page.getByRole('link', { name: 'Explore treatments', exact: true })
    await explore.focus()
    assert.ok(await explore.evaluate((el) => el === document.activeElement))
    await page.keyboard.press('Enter')
    await page.waitForURL((url) => url.hash === '#treatments')
    await page.waitForFunction(() => {
      const heading = document.querySelector('#care-heading').getBoundingClientRect()
      const nav = document.querySelector('.practice-nav').getBoundingClientRect()
      return heading.top >= nav.bottom && heading.bottom <= innerHeight
    })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    assert.deepEqual(errors, [])
    console.log(
      width + 'px passed ' + (reduced ? 'reduced motion' : 'reversible motion') + ' and keyboard skip',
    )
  } finally {
    await page.close()
  }
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await check(browser, viewport, false)
    await check(browser, viewport, true)
  }
} finally {
  await browser.close()
}
