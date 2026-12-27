// Run against an already running production preview. No captures are written to disk.
// node scripts/check-particles.mjs http://127.0.0.1:3000/
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import assert from 'node:assert/strict'

const base = process.argv[2] || 'http://127.0.0.1:3000/'
const browser = await chromium.launch({ channel: 'chrome' })
const selector = '.stage canvas.particle-field'
const reviewField = '#words canvas.particle-field'
const sizes = [
  [1440, 900],
  [390, 844],
]
const failures = []

function delta(a, b, i) {
  return Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]))
}

async function measure(page, width, phase, field = selector) {
  // Two control frames suppress unrelated motion such as the scroll cue.
  const frame = async (hidden = false) => {
    const style =
      field +
      ' { transition: none !important; visibility: ' +
      (hidden ? 'hidden' : 'visible') +
      ' !important; }'
    const png = await page.screenshot({ type: 'png', scale: 'css', style })
    return sharp(png).removeAlpha().raw().toBuffer()
  }
  const control = await frame(true)
  const a = await frame()
  await page.waitForTimeout(230)
  const b = await frame()
  const end = await frame(true)
  const bins = Array(8).fill(0)
  const edges = [0, 0]
  let motion = 0,
    overlap = 0
  const rect = field === selector ? await page.locator('.portrait-plate').boundingBox() : null
  // Test regions well inside the face, neck and jacket independently of the
  // path used by the renderer. Compare with two stills with the canvas hidden.
  const regions =
    width <= 760
      ? [
          [0.42, 0.21, 0.57, 0.55],
          [0.44, 0.55, 0.54, 0.73],
          [0.34, 0.88, 0.61, 0.978],
        ]
      : [
          [0.64, 0.2, 0.76, 0.47],
          [0.65, 0.47, 0.74, 0.76],
          [0.56, 0.82, 0.78, 0.978],
        ]
  for (let i = 0; i < a.length; i += 3) {
    if (delta(control, end, i) > 3) continue
    if (Math.max(delta(control, a, i), delta(control, b, i)) < 10) continue
    const x = ((i / 3) % width) / width
    if (rect) {
      const u = (x * width - rect.x) / rect.width
      const v = (Math.floor(i / 3 / width) - rect.y) / rect.height
      if (regions.some(([l, t, r, b]) => u >= l && u <= r && v >= t && v <= b)) overlap++
    }
    bins[Math.floor(x * 8)]++
    if (x < 0.04) edges[0]++
    if (x >= 0.96) edges[1]++
    if (delta(a, b, i) >= 8) motion++
  }
  assert.equal(overlap, 0, phase + ' particles visible inside the portrait')
  const report = phase + ' bins=' + bins.join(',') + ' edges=' + edges.join('/') + ' moving=' + motion
  return { report, covered: bins.every((n) => n >= 8) && edges.every((n) => n >= 3), moving: motion >= 40 }
}

async function checkReviews(page, width, moving) {
  await page.locator('#words').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await page.waitForSelector(reviewField + '[data-ready="true"]')
  // Let the first WebGL frame reach the compositor before hiding it for comparison.
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  const result = await measure(page, width, 'reviews', reviewField)
  assert.ok(result.covered, result.report)
  assert.equal(result.moving, moving, result.report)
}

// Freeze ambient movement and revisit identical positions from both directions.
async function checkTreatments(page, distance, mobile) {
  const photos = page.locator('.treatment-shot img')
  assert.equal(await photos.count(), 3)
  const assets = await photos.evaluateAll(async (images) => {
    await Promise.all(images.map((image) => image.decode()))
    return images.map((image) => image.currentSrc)
  })
  assert.equal(new Set(assets).size, 3)
  for (const asset of assets) assert.equal(asset.includes('-center.'), mobile)
  const positions = [0.5, 0.75, 1, 1.5, 1.75, 2, 2.5, 2.75, 3]
  const forward = new Map()
  for (const beat of [...positions, ...positions.slice(0, -1).reverse()]) {
    const state = await page.evaluate(async (top) => {
      scrollTo({ top, behavior: 'instant' })
      for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
      const opacity = (element) => Number(getComputedStyle(element).opacity)
      return {
        scene: Number(document.querySelector('.stage').dataset.scene),
        model: opacity(document.querySelector('.model')),
        photos: [...document.querySelectorAll('.treatment-shot img')].map(opacity),
        title: document.querySelector('.panels article:not([inert])')?.id,
        progress: document.querySelector('.scene-progress').style.transform,
      }
    }, beat * distance)
    const chapter = Math.ceil(beat)
    assert.equal(state.scene, chapter)
    assert.equal(state.title, 'care-' + chapter)
    assert.equal(state.model, Number(!Number.isInteger(beat)))
    assert.deepEqual(
      state.photos,
      [1, 2, 3].map((i) => Number(i === beat)),
    )
    if (forward.has(beat)) assert.deepEqual(state, forward.get(beat))
    else forward.set(beat, state)
  }
}

async function check([width, height], mode) {
  const mobile = width === 390
  const name = width + ' ' + mode
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(3500)
  page.on('pageerror', (e) => failures.push(name + ' ' + e.message.slice(0, 110)))
  page.on('request', (r) => {
    if (/\/media\/motion\/|\.(mp4|webm)$/i.test(new URL(r.url()).pathname))
      failures.push(name + ' unexpected motion download ' + r.url())
  })
  try {
    if (mode === '2d')
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
          if (/webgl/i.test(type)) return null
          return original.call(this, type, ...rest)
        }
      })
    await page.goto(base, { waitUntil: 'load', timeout: 9000 })
    await page.evaluate(async () => {
      await Promise.all([document.fonts.ready, document.querySelector('.portrait').decode()])
    })
    const stage = page.locator('.stage')
    assert.equal(await stage.locator('.motion-toggle, .lucide-pause').count(), 0)
    assert.equal(await page.locator('#words .ripples, ' + reviewField + '[data-ready]').count(), 0)
    const art = stage.locator('.intro-art')
    const portrait = art.locator('img.portrait')
    assert.equal(await art.locator('video, .portrait-motion, .portrait-blink').count(), 0)
    assert.ok(await portrait.isVisible(), 'missing portrait photo')
    if (mode === 'reduce') {
      await page.waitForFunction(
        () => document.querySelectorAll('.paths:not([inert]) article:not([inert])').length === 3,
      )
      const result = await stage.evaluate((el) => ({
        pinned: getComputedStyle(el).position === 'sticky',
        loops: el
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).length,
      }))
      assert.equal(result.pinned, false, 'reduced motion still pinned')
      assert.equal(result.loops, 0, 'reduced motion has animation loops')
      assert.equal(await page.locator('.panels .path-still img').count(), 3)
      const shown = await page.locator(selector).isVisible()
      if (shown) {
        // A visible canvas may still be empty before its first static frame.
        await page.waitForSelector(selector + '[data-ready="true"]')
        assert.equal(
          (await measure(page, width, 'reduced')).moving,
          false,
          'reduced motion particles still moving',
        )
      }
      await checkReviews(page, width, false)
      console.log(name + ' unpinned, 3 accessible care paths, particles ' + (shown ? 'still' : 'hidden'))
      return
    }
    await page.waitForSelector(selector + '[data-ready="true"]')
    const renderer = await page.locator(selector).evaluate((el) => (el.getContext('2d') ? '2d' : 'webgl'))
    assert.equal(renderer, mode, 'unexpected renderer ' + renderer)
    const distance = await stage.evaluate(
      (el) => (el.closest('.experience').offsetHeight - el.offsetHeight) / 3,
    )
    assert.ok(distance > 0)
    await page.waitForTimeout(230)
    assert.equal(await page.evaluate(() => scrollY), 0)
    const bounds = await portrait.boundingBox()
    if (!mobile) {
      const light = page.locator('.portrait-light')
      await page.mouse.move(4, height - 4)
      await page.waitForTimeout(600)
      const low = await light.boundingBox()
      await page.mouse.move(width - 4, 4)
      await page.waitForTimeout(650)
      const high = await light.boundingBox()
      assert.ok(low.y - high.y > 95 && high.x - low.x > 34, 'rim light did not travel up the hairline')
      assert.deepEqual(await portrait.boundingBox(), bounds, 'pointer moved the portrait')
    }
    const pause = page.getByRole('button', { name: 'Pause background motion' })
    assert.ok(await pause.evaluate((el) => el.getBoundingClientRect().bottom <= 0))
    await pause.focus()
    assert.ok(await pause.evaluate((el) => el.getBoundingClientRect().top >= 0))
    await pause.press('Enter')
    await page.waitForSelector('.stage[data-paused]')
    // The button ripple and fill finish independently of the paused particle field.
    await page.waitForFunction(
      () => !document.querySelector('.motion-toggle').getAnimations({ subtree: true }).length,
    )
    assert.equal((await measure(page, width, 'paused')).moving, false, 'particles still moving on pause')
    await checkTreatments(page, distance, mobile)
    await checkReviews(page, width, false)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForSelector('.stage[data-scene="0"]')
    await page.getByRole('button', { name: 'Resume background motion' }).press('Enter')
    await page.keyboard.press('Tab')
    const before = await measure(page, width, 'open')
    // Check the visible transition, when a scroll zoom could still move the face.
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), distance * 0.22)
    await page.waitForFunction(() => {
      const opacity = Number(getComputedStyle(document.querySelector('.intro-art')).opacity)
      return opacity > 0.2 && opacity < 0.8
    })
    assert.deepEqual(await portrait.boundingBox(), bounds, 'scroll moved or scaled the portrait')
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), distance)
    await page.waitForSelector('.stage[data-scene="1"]')
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.intro-art')).opacity === '0')
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForSelector('.stage[data-scene="0"]')
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.intro-art')).opacity === '1')
    assert.deepEqual(await portrait.boundingBox(), bounds, 'reverse scroll moved the portrait')
    const after = await measure(page, width, 'return')
    await checkReviews(page, width, true)
    console.log(name + ' ' + before.report + ' | ' + after.report)
    for (const m of [before, after]) {
      if (!m.covered || !m.moving)
        failures.push(name + ' ' + m.report.split(' ')[0] + ' coverage=' + m.covered + ' motion=' + m.moving)
    }
  } catch (e) {
    failures.push(name + ' ' + e.message.split('\n')[0].slice(0, 180))
  } finally {
    await page.close()
  }
}

try {
  for (const mode of ['webgl', '2d', 'reduce']) await Promise.all(sizes.map((size) => check(size, mode)))
} finally {
  await browser.close()
}
if (failures.length) {
  console.error('Failed', failures)
  process.exitCode = 1
}
