/** Verify that scroll, chapter jumps, dragging and keyboard input use the same camera path. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://127.0.0.1:3000/'
const manifest = async (name) =>
  JSON.parse(await readFile(new URL('../content/' + name + '.json', import.meta.url), 'utf8'))
const coast = await manifest('journey')
const studio = await manifest('studio')
assert.equal(coast.count, 401)
assert.equal(coast.stops.at(-1), 400)
assert.equal(studio.count, 497)
assert.equal(studio.stops[0], 0)
// The last frame at the coast is the first frame in the studio.
const stops = [...coast.stops, ...studio.stops.slice(1).map((n) => n + 400)]
const labels = [
  'Dr. Asandra',
  'The visit',
  'Women',
  'Men',
  'Longevity',
  'Meet the doctor',
  'In the media',
  'Request',
  'A real conversation',
  'Comprehensive bloodwork',
  'Your results, explained',
  'Your plan',
  'Ongoing care',
  'Review 1',
  'Review 2',
  'Review 3',
  'The Journal',
  'Beverly Hills',
  'Newport Beach',
  'Virtual',
  'Consultation',
]
const rests = [
  0, 1, 2.2, 3.35, 4.8, 5.8, 6.7, 7.55, 8, 8.45, 8.9, 9.35, 9.8, 10.6, 11.15, 11.7, 12.5, 13.45, 14, 14.55,
  15.6,
].map((position) => position / 15.6)
const moves = rests.slice(1).map((end, i) => {
  const distance = end - rests[i]
  return [rests[i] + (i === 0 ? 0.04 : 0.17) * distance, end - 0.17 * distance]
})
assert.equal(labels.length, rests.length)
assert.equal(stops.length, rests.length)
assert.equal(stops[0], 0)
assert.equal(stops.at(-1), 896)
assert.ok(stops.every((frame, i) => Number.isInteger(frame) && (!i || frame > stops[i - 1])))

const positions = [
  ...rests,
  ...moves.flatMap(([a, b]) => [0.32, 0.68].map((t) => a + (b - a) * t)),
  // On either side of the shared endpoint, check frames 399 and 401 explicitly.
  moves[3][1] - 0.01 * (moves[3][1] - moves[3][0]),
  moves[4][0] + 0.028 * (moves[4][1] - moves[4][0]),
].sort((a, b) => a - b)

// Compare the decoded camera pixels directly. The HTML captions are separate
// and Chromium can rasterize subpixel text slightly differently on reverse.
async function pixels(canvas) {
  const { ratio, hash } = await canvas.evaluate(async (el) => {
    const { width, height } = el
    const data = el.getContext('2d').getImageData(0, 0, width, height).data
    const hash = await crypto.subtle.digest('SHA-256', data)
    return { ratio: width / height, hash: [...new Uint8Array(hash)].join('-') }
  })
  // The canvas retains its original film proportions even when the viewport
  // crops it. Some high-resolution coastal images round to whole video pixels.
  assert.ok(Math.abs(ratio - 2.35) < 0.02, 'Unexpected source aspect ratio: ' + ratio)
  return hash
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
    const slider = page.locator('.scrubber')
    const canvas = page.locator('.cinemascope canvas')
    await page.waitForSelector('.cinemascope canvas[data-frame]')
    await page.evaluate(() =>
      Promise.all([document.fonts.ready, document.querySelector('.portrait').decode()]),
    )
    assert.equal(await canvas.count(), 1)
    const viewport = { x: 0, y: 0, width, height }
    const film = page.locator('.cinemascope')
    for (const layer of [canvas, film.locator('.portrait')]) {
      assert.deepEqual(await layer.boundingBox(), viewport)
      assert.equal(await layer.evaluate((el) => getComputedStyle(el).objectFit), 'cover')
    }
    // A low-resolution preview can represent the correct frame index while
    // the final image is still decoding. Only compare fully resolved pixels.
    const waitForFrame = (frame, scene) =>
      page.waitForFunction(
        ({ frame, scene, resting, motionWidth }) => {
          const el = document.querySelector('.cinemascope canvas')
          return (
            el.dataset.frame === String(frame) &&
            (resting ? el.width >= 1880 : el.width === motionWidth) &&
            document.querySelector('.stage').dataset.scene === String(scene)
          )
        },
        { frame, scene, resting: stops.includes(frame), motionWidth: 1504 },
      )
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
      await waitForFrame(frame, scene)
      assert.equal(await slider.getAttribute('aria-valuetext'), labels[scene])
      assert.deepEqual(await film.boundingBox(), viewport)
      const hash = await pixels(canvas)
      if (frames.has(p)) assert.equal(hash, frames.get(p), width + 'px changed on reverse at frame ' + frame)
      else frames.set(p, hash)
      if (scene >= 2 && scene <= 4) {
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
    await move(rests[1])
    await page.mouse.down()
    await move(rests[4])
    await page.waitForSelector('#care-3:not([inert])')
    await move(rests[16])
    await page.waitForSelector('.stage[data-scene="16"]')
    await move(rests[2])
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
    const chapters = page.locator('.film-grid')
    for (const name of ['Longevity', 'Journal', 'The visit', 'Men']) {
      await page.locator('.chapter-index').click()
      await chapters
        .locator('button')
        .filter({ hasText: new RegExp('\\b' + name + '$') })
        .click()
      await chapters.waitFor({ state: 'hidden' })
    }
    await waitForFrame(stops[3], 3)
    assert.ok(Math.abs((await position()) - rests[3]) < 0.001)
    assert.equal(await slider.getAttribute('aria-valuetext'), labels[3])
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
