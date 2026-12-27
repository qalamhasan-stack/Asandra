/** Verify the same camera frames under scroll, dragging and keyboard navigation. */
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://127.0.0.1:3000/'
const shots = JSON.parse(await readFile(new URL('../content/sequence.json', import.meta.url), 'utf8'))
const labels = ['Dr. Asandra', 'The visit', 'Women', 'Men', 'Longevity']
// Overlaps are part of the edit. Check both decoded frames during each cut.
const spans = [
  [0, 0.236],
  [0.184, 0.506],
  [0.454, 0.776],
  [0.724, 1],
]
const positions = [
  0, 0.03, 0.07, 0.12, 0.17, 0.2, 0.22, 0.25, 0.315, 0.37, 0.44, 0.47, 0.49, 0.54, 0.585, 0.65, 0.7, 0.74,
  0.76, 0.8, 0.855, 0.92, 0.98, 1,
]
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
    assert.ok(range > 0)
    const frames = new Map()
    for (const p of [...positions, ...positions.slice().reverse()]) {
      const top = Math.round(range * p)
      const scene = [0.055, 0.21, 0.48, 0.75].filter((cut) => p >= cut).length
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)
      await page.waitForFunction(
        ({ target, scene, spans, shots, width }) => {
          const value = document.querySelector('.scrubber').valueAsNumber
          if (
            Math.abs(value - target) > 0.0005 ||
            Number(document.querySelector('.stage').dataset.scene) !== scene
          )
            return false
          const layers = document.querySelectorAll('.cinemascope .shot')
          return spans.every(([start, end], i) => {
            const visible = value > start && (value < end || end === 1)
            const layer = layers[i]
            if (!visible) return Number(getComputedStyle(layer).opacity) === 0
            const canvas = layer.querySelector('canvas')
            const frame = Math.round(((value - start) / (end - start)) * (shots[i].count - 1))
            return (
              Number(getComputedStyle(layer).opacity) > 0 &&
              canvas.width === (width <= 760 ? 752 : shots[i].width) &&
              Number(canvas.dataset.frame) === frame
            )
          })
        },
        { target: top / range, scene, spans, shots, width },
      )
      assert.equal(await slider.getAttribute('aria-valuetext'), labels[scene])
      const image = await page.locator('.cinemascope').boundingBox()
      assert.ok(Math.abs(image.width / image.height - 2.35) < 0.001)
      const frame = await sharp(await page.screenshot({ clip: image }))
        .raw()
        .toBuffer()
      if (frames.has(p)) {
        // At a translucent edge Chrome can round a channel one level differently.
        const forward = frames.get(p)
        assert.equal(frame.length, forward.length)
        let differences = 0
        for (let i = 0; i < frame.length; i++) {
          if (frame[i] === forward[i]) continue
          assert.ok(Math.abs(frame[i] - forward[i]) <= 1, width + ' changed on reverse at ' + p)
          differences++
        }
        assert.ok(differences <= 100, width + ' changed ' + differences + ' channels on reverse at ' + p)
      } else {
        for (const prior of frames.values()) assert.ok(!frame.equals(prior), 'Duplicate frame at ' + p)
        frames.set(p, frame)
      }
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
    assert.equal(frames.size, positions.length)
    const line = await slider.boundingBox()
    const move = (ratio) =>
      page.mouse.move(line.x + line.width * ratio, line.y + line.height / 2, { steps: 8 })
    await move(0.14)
    await page.mouse.down()
    await move(0.86)
    await page.waitForSelector('#care-3:not([inert])')
    await move(0.315)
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
        ' reversible positions, dragging, keyboard navigation and reduced motion.',
    )
  }
} finally {
  await browser.close()
}
