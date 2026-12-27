/** Verify that scroll, chapter jumps, dragging and keyboard input use the same camera path. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://127.0.0.1:3000/'
const { count, stops } = JSON.parse(
  await readFile(new URL('../content/journey.json', import.meta.url), 'utf8'),
)
const labels = ['Dr. Asandra', 'The visit', 'Women', 'Men', 'Longevity']
const rests = [0, 0.21, 0.47, 0.705, 1]
const moves = [
  [0.012, 0.175],
  [0.245, 0.435],
  [0.505, 0.67],
  [0.74, 0.966],
]
assert.equal(stops.length, rests.length)
assert.equal(stops[0], 0)
assert.equal(stops.at(-1), count - 1)
assert.ok(stops.every((frame, i) => Number.isInteger(frame) && (!i || frame > stops[i - 1])))

const positions = [
  ...rests,
  ...moves.flatMap(([a, b]) => [0.15, 0.32, 0.5, 0.68, 0.85].map((t) => a + (b - a) * t)),
].sort((a, b) => a - b)

// Compare the decoded camera pixels directly. The HTML captions are separate
// and Chromium can rasterize subpixel text slightly differently on reverse.
async function pixels(canvas) {
  return canvas.evaluate(async (el) => {
    const { width, height } = el
    const data = el.getContext('2d').getImageData(0, 0, width, height).data
    const hash = await crypto.subtle.digest('SHA-256', data)
    return [...new Uint8Array(hash)].join('-')
  })
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference' })
    page.setDefaultTimeout(8000)
    const videos = []
    page.on('request', (request) => {
      if (/\.(mp4|webm)$/i.test(new URL(request.url()).pathname)) videos.push(request.url())
    })
    await page.goto(url)
    const slider = page.getByRole('slider', { name: 'Treatment sequence' })
    const canvas = page.locator('.cinemascope canvas')
    await page.waitForSelector('.page-index[data-motion]')
    await page.evaluate(() =>
      Promise.all([document.fonts.ready, document.querySelector('.portrait').decode()]),
    )
    assert.equal(await canvas.count(), 1)
    const range = await page
      .locator('.experience')
      .evaluate((track) => track.offsetHeight - track.querySelector('.stage').offsetHeight)
    assert.ok(range > 0)
    const frames = new Map()
    for (const p of [...positions, ...positions.slice().reverse()]) {
      const top = Math.round(range * p)
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)
      await page.waitForFunction(
        (target) => Math.abs(document.querySelector('.scrubber').valueAsNumber - target) < 0.0005,
        top / range,
      )
      // Evaluate the snapped scroll position to avoid a one-pixel rounding error at a midpoint.
      const progress = await slider.evaluate((s) => s.valueAsNumber)
      let scene = 0
      let frame = stops[0]
      for (const [i, [a, b]] of moves.entries()) {
        if (progress < a) break
        const t = Math.min(1, (progress - a) / (b - a))
        const q = 0.64 * t + 0.36 * t * t * (3 - 2 * t)
        frame = Math.round(stops[i] + (stops[i + 1] - stops[i]) * q)
        if (progress >= (a + b) / 2) scene = i + 1
      }
      await page.waitForFunction(
        ({ frame, width, scene }) => {
          const el = document.querySelector('.cinemascope canvas')
          return (
            el.dataset.frame === String(frame) &&
            el.width === width &&
            document.querySelector('.stage').dataset.scene === String(scene)
          )
        },
        { frame, width: width <= 760 ? 752 : 1504, scene },
      )
      assert.equal(await slider.getAttribute('aria-valuetext'), labels[scene])
      const image = await page.locator('.cinemascope').boundingBox()
      assert.ok(Math.abs(image.width / image.height - 2.35) < 0.001)
      const hash = await pixels(canvas)
      if (frames.has(p)) assert.equal(hash, frames.get(p), width + 'px changed on reverse at frame ' + frame)
      else frames.set(p, hash)
      if (scene >= 2) {
        const article = page.locator('.panels article:not([inert])')
        assert.equal(await article.getAttribute('id'), 'care-' + (scene - 1))
        const box = await article.boundingBox()
        assert.ok(
          box.y + box.height <= (await slider.boundingBox()).y,
          'Keep treatment copy clear of the controls',
        )
      }
    }
    assert.equal(
      new Set(frames.values()).size,
      positions.length,
      'Duplicate camera frames at distinct positions',
    )
    const line = await slider.boundingBox()
    const move = (ratio) =>
      page.mouse.move(line.x + line.width * ratio, line.y + line.height / 2, { steps: 8 })
    await move(0.21)
    await page.mouse.down()
    await move(0.95)
    await page.waitForSelector('#care-3:not([inert])')
    await move(0.4)
    await page.mouse.up()
    await page.waitForSelector('#care-1:not([inert])')
    assert.equal(await slider.getAttribute('aria-valuetext'), 'Women')
    const position = () => slider.evaluate((el) => el.valueAsNumber)
    const before = await position()
    await slider.press('ArrowRight')
    await page.waitForFunction((p) => document.querySelector('.scrubber').valueAsNumber > p, before)
    const after = await position()
    await slider.press('ArrowLeft')
    await page.waitForFunction((p) => document.querySelector('.scrubber').valueAsNumber < p, after)
    // Rapid jumps should settle on the correct still even if a previous request finishes late.
    const chapters = page.locator('.path-copy')
    for (const index of [4, 1, 3]) {
      await chapters.getByRole('button', { name: labels[index], exact: true }).click()
    }
    await page.waitForFunction(
      ({ p, frame, width }) => {
        const el = document.querySelector('.cinemascope canvas')
        return (
          Math.abs(document.querySelector('.scrubber').valueAsNumber - p) < 0.001 &&
          el.dataset.frame === String(frame) &&
          el.width === width
        )
      },
      { p: rests[3], frame: stops[3], width: width <= 760 ? 752 : 1504 },
    )
    assert.equal(await pixels(canvas), frames.get(rests[3]))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForSelector('.stage[data-stacked] .path-still img')
    const accessible = page.locator('.panels article:not([inert])')
    assert.equal(await accessible.count(), 3)
    for (const article of await accessible.all()) {
      assert.ok(await article.locator('.path-still img').isVisible())
      assert.ok((await article.getByRole('link').count()) > 1)
    }
    assert.equal(await page.locator('.scrubber').isVisible(), false)
    assert.deepEqual(videos, [])
    await page.close()
    console.log(
      width +
        'px passed ' +
        positions.length +
        ' reversible camera positions, fast chapter jumps, dragging, keyboard navigation and reduced motion.',
    )
  }
} finally {
  await browser.close()
}
