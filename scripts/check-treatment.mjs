/** Verify scroll, pointer and keyboard control on the same treatment timeline. */
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://127.0.0.1:3000/'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference' })
    page.setDefaultTimeout(5000)
    await page.goto(url)
    const slider = page.getByRole('slider', { name: 'Treatment sequence' })
    await page.waitForSelector('.page-index[data-motion]')
    await page.evaluate(() =>
      Promise.all([
        document.fonts.ready,
        ...Array.from(document.querySelectorAll('.cinemascope img, .film-preview img'), (img) =>
          img.decode(),
        ),
      ]),
    )
    const range = await page
      .locator('.experience')
      .evaluate((track) => track.offsetHeight - track.querySelector('.stage').offsetHeight)
    const positions = Array.from({ length: 19 }, (_, i) => i / 2)
    const frames = new Map()
    for (const p of [...positions, ...positions.slice().reverse()]) {
      const top = Math.round((range * p) / 9)
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)
      await page.waitForFunction(
        (target) => {
          const input = document.querySelector('.scrubber')
          const active =
            [...document.querySelectorAll('.shot')].findIndex((el) => el.hasAttribute('data-current')) + 1
          return Math.abs(input.valueAsNumber - target) < 0.0001 && active === Math.round(target)
        },
        (9 * top) / range,
      )
      // Let the navigation controls settle before comparing the opening portrait.
      // Their transition can affect rounding along the composited image edge.
      if (p === 0) {
        await page.locator('.scene-controls').evaluate(async (node) => {
          await Promise.all(node.getAnimations({ subtree: true }).map((animation) => animation.finished))
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
        })
      }
      const image = await page.locator('.cinemascope').boundingBox()
      assert.ok(Math.abs(image.width / image.height - 2.35) < 0.001)
      const frame = await page.screenshot({ clip: image })
      if (frames.has(p)) assert.ok(frame.equals(frames.get(p)), width + ' changed on reverse at ' + p)
      frames.set(p, frame)
      if (Number.isInteger(p) && p > 0) {
        const article = page.locator('.panels article:not([inert])')
        const box = await article.boundingBox()
        assert.ok(box.y + box.height < (await slider.boundingBox()).y)
        if (width <= 760) assert.ok(box.y >= image.y + image.height)
        assert.equal(await article.locator('.path-story span:visible').count(), 1)
        assert.match(
          await article.locator('.beat span:visible').innerText(),
          new RegExp('^0' + (((p - 1) % 3) + 1)),
        )
      }
    }
    assert.equal(
      new Set([...frames.values()].map((frame) => frame.toString('base64'))).size,
      positions.length,
    )
    const line = await slider.boundingBox()
    const move = (ratio) =>
      page.mouse.move(line.x + line.width * ratio, line.y + line.height / 2, { steps: 8 })
    await move(1 / 9)
    await page.mouse.down()
    await move(8 / 9)
    await page.waitForSelector('#care-3:not([inert])')
    await move(2 / 9)
    await page.mouse.up()
    await page.waitForSelector('#care-1:not([inert])')
    assert.equal(await slider.getAttribute('aria-valuetext'), 'Women, Your care plan')
    await slider.press('ArrowRight')
    await page.waitForFunction(
      () => document.querySelector('.scrubber').getAttribute('aria-valuetext') === 'Women, Your goal',
    )
    await slider.press('ArrowLeft')
    await page.waitForFunction(
      () => document.querySelector('.scrubber').getAttribute('aria-valuetext') === 'Women, Your care plan',
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForSelector('.path-still img')
    assert.equal(await page.locator('.panels article:not([inert])').count(), 3)
    await page.locator('.path-story span:visible').nth(8).waitFor()
    assert.equal(await page.locator('.path-story span:visible').count(), 9)
    assert.equal(await page.locator('.scrubber').isVisible(), false)
    await page.close()
    console.log(width + 'px passed 19 reversible frames, dragging, keyboard navigation and reduced motion.')
  }
} finally {
  await browser.close()
}
