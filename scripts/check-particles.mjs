// Run against an already running production preview. No captures are written to disk.
// node scripts/check-particles.mjs http://127.0.0.1:3000/
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import assert from 'node:assert/strict'

const base = process.argv[2] || 'http://127.0.0.1:3000/'
const browser = await chromium.launch({ channel: 'chrome' })
const selector = '.stage canvas.particle-field'
const sizes = [
  [1440, 900],
  [390, 844],
]
const failures = []

function delta(a, b, i) {
  return Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]))
}

async function measure(page, width, phase) {
  // Two control frames suppress unrelated motion such as the scroll cue.
  const frame = async (hidden = false) => {
    const style = hidden ? selector + ' { opacity: 0 !important; }' : ''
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
  let motion = 0
  for (let i = 0; i < a.length; i += 3) {
    if (delta(control, end, i) > 3) continue
    if (Math.max(delta(control, a, i), delta(control, b, i)) < 10) continue
    const x = ((i / 3) % width) / width
    bins[Math.floor(x * 8)]++
    if (x < 0.04) edges[0]++
    if (x >= 0.96) edges[1]++
    if (delta(a, b, i) >= 8) motion++
  }
  const report = phase + ' bins=' + bins.join(',') + ' edges=' + edges.join('/') + ' moving=' + motion
  return { report, covered: bins.every((n) => n >= 8) && edges.every((n) => n >= 3), moving: motion >= 40 }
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
      const shown = await page.locator(selector).isVisible()
      if (shown)
        assert.equal(
          (await measure(page, width, 'reduced')).moving,
          false,
          'reduced motion particles still moving',
        )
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
    const before = await measure(page, width, 'open')
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), distance)
    await page.waitForSelector('.stage[data-scene="1"]')
    await page.waitForTimeout(360)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForSelector('.stage[data-scene="0"]')
    await page.waitForTimeout(620)
    const after = await measure(page, width, 'return')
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
