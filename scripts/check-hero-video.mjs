// node scripts/check-hero-video.mjs http://127.0.0.1:3053/Asandra/v3/
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:3000/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
const hero = '.practice-hero video.hero-video'
const film = '.practice-film video'

async function check(browser, viewport, reducedMotion) {
  const mobile = viewport.height > viewport.width
  // Use a clean context so a previous run cannot hide an unwanted download.
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion })
  page.setDefaultTimeout(30000)
  const requests = new Set()
  const errors = []
  const button = (name) => page.getByRole('button', { name })
  const paused = () => page.waitForFunction((selector) => document.querySelector(selector)?.paused, hero)
  const playing = async (selector = hero) => {
    const frame = await page.locator(selector).evaluate((el) => el.getVideoPlaybackQuality().totalVideoFrames)
    await page.waitForFunction(
      ({ selector, frame }) => {
        const video = document.querySelector(selector)
        return (
          video &&
          !video.paused &&
          video.videoWidth &&
          video.currentTime > 0 &&
          video.getVideoPlaybackQuality().totalVideoFrames > frame
        )
      },
      { selector, frame },
    )
  }
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => {
    // Chrome can send multiple byte-range requests for one movie.
    if (/\.mp4$/i.test(new URL(request.url()).pathname)) requests.add(request.url())
  })

  try {
    const response = await page.goto(site.href)
    assert.ok(response?.ok(), 'Unable to open ' + site.href)
    await page.locator('.practice-hero h1').waitFor()
    await page.locator('.signature').waitFor({ state: 'detached' })
    if (reducedMotion === 'reduce') {
      // Confirm hydration before checking the absence of a request.
      await button('Open menu').click()
      await button('Close menu').click()
      await page.locator('.practice-menu').waitFor({ state: 'hidden' })
      assert.ok(await page.locator(hero).evaluateAll((videos) => videos.every((v) => v.paused)))
      assert.deepEqual([...requests], [], 'Reduced motion started a video download')
      assert.deepEqual(errors, [])
      console.log(viewport.width + 'px passed reduced motion without a video download')
      return
    }

    await playing()
    const video = await page.locator(hero).evaluate((el) => {
      const rect = el.getBoundingClientRect()
      return {
        source: el.currentSrc,
        width: el.videoWidth,
        height: el.videoHeight,
        inlineLoop: el.muted && el.loop && el.playsInline,
        coversViewport:
          rect.left <= 1 && rect.top <= 1 && rect.right >= innerWidth - 1 && rect.bottom >= innerHeight - 1,
        fit: getComputedStyle(el).objectFit,
        overflow: document.documentElement.scrollWidth - innerWidth,
      }
    })
    assert.ok(video.coversViewport && video.overflow <= 1, 'Hero must cover the viewport without overflow')
    assert.equal(video.fit, 'cover')
    assert.ok(video.inlineLoop, 'Expected muted, looping inline playback')
    assert.equal(video.height > video.width, mobile, 'Wrong video orientation')
    assert.ok(
      video.width >= (mobile ? 720 : 1920) && video.height >= (mobile ? 1280 : 1080),
      'Low resolution hero',
    )
    assert.deepEqual([...requests], [video.source], 'Only the selected background should load on arrival')

    if (process.argv.includes('--cache')) {
      // Simulate a seek with no network. Compare actual bytes with the encoded file.
      await page.waitForFunction(async (url) => !!(await caches.match(url)), video.source)
      const file = readFileSync('media/hero/' + (mobile ? 'portrait' : 'landscape') + '.mp4')
      const point = Math.floor(file.length / 2)
      await page.context().setOffline(true)
      try {
        const range = await page.evaluate(
          async ({ url, point }) => {
            const res = await fetch(url, { headers: { Range: 'bytes=' + point + '-' + (point + 63) } })
            return [
              res.status,
              res.headers.get('content-range'),
              Array.from(new Uint8Array(await res.arrayBuffer())),
            ]
          },
          { url: video.source, point },
        )
        assert.deepEqual(range, [
          206,
          'bytes ' + point + '-' + (point + 63) + '/' + file.length,
          Array.from(file.subarray(point, point + 64)),
        ])
        console.log(viewport.width + 'px passed offline byte-range replay')
      } finally {
        await page.context().setOffline(false)
      }
    }
    await button('Pause background video').click()
    await paused()
    await button('Play background video').click()
    await playing()
    await button('Open menu').click()
    await paused()
    await button('Close menu').click()
    await playing()
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
    await paused()
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await playing()
    assert.deepEqual([...requests], [video.source], 'The full film must wait for explicit playback')

    await button(/Watch the film/i).click()
    await page.locator(film).waitFor()
    await paused()
    await playing(film)
    const fullSource = await page.locator(film).evaluate((el) => el.currentSrc)
    assert.notEqual(fullSource, video.source)
    assert.ok(requests.has(fullSource), 'The full film should load on demand')
    await button('Close film').click()
    await page.locator(film).waitFor({ state: 'hidden' })
    await playing()
    assert.deepEqual(errors, [])
    console.log(
      viewport.width +
        'px passed ' +
        video.width +
        '×' +
        video.height +
        ' playback, coverage, controls, scroll and full film',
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
    await check(browser, viewport, 'no-preference')
    await check(browser, viewport, 'reduce')
  }
} finally {
  await browser.close()
}
