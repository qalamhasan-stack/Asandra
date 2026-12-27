// node scripts/check-hero-video.mjs http://127.0.0.1:3053/Asandra/v3/
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:3000/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
const hero = '.practice-hero video.hero-video'
const film = '.practice-film video'
const file = readFileSync('media/video/film.mp4')
const hash = createHash('sha256').update(file).digest('hex').slice(0, 16)
const original = new URL('media/video/film.' + hash + '.mp4', site).href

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
        duration: el.duration,
        speed: el.playbackRate,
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
    assert.equal(video.source, original, 'The hero must use the original practice film')
    assert.deepEqual([video.width, video.height], [1280, 720])
    assert.equal(video.speed, 1)
    assert.ok(Math.abs(video.duration - 192.27) < 0.1, 'Expected the full 3:12 film')
    assert.deepEqual([...requests], [original], 'Only the original film should load')

    if (process.argv.includes('--cache')) {
      // Simulate a seek with no network. Compare actual bytes with the encoded file.
      // This Playwright version treats an async predicate as truthy before
      // it resolves. Wait for the whole download, even on a slow connection.
      await page.evaluate(
        async ({ url, size }) => {
          const start = performance.now()
          while (performance.now() - start < 60000) {
            const cached = await caches.match(url)
            if (cached?.status === 200 && (await cached.blob()).size === size) return
            await new Promise((resolve) => setTimeout(resolve, 150))
          }
          throw new Error('The complete practice film was not cached within 60 seconds')
        },
        { url: video.source, size: file.length },
      )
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
    assert.deepEqual([...requests], [video.source], 'Do not load alternate edits')

    await button(/Watch the film/i).click()
    await page.locator(film).waitFor()
    await paused()
    await playing(film)
    const fullSource = await page.locator(film).evaluate((el) => [el.currentSrc, el.muted, el.controls])
    assert.deepEqual(
      fullSource,
      [original, false, true],
      'The original film should open with sound and controls',
    )
    assert.deepEqual([...requests], [original])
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
