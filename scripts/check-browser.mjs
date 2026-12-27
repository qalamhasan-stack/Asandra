/** Run against a local build with Google Chrome installed. No form data is sent. */
import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const baseURL = process.argv[2] ?? 'http://127.0.0.1:3050'
const pages = JSON.parse(await readFile('content/pages.json', 'utf8'))
const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({ baseURL })
const failures = new Set()
function listen(page) {
  page.on('pageerror', (err) => failures.add(page.url() + ' ' + err.message))
  page.on('response', (res) => {
    if (res.status() >= 400) failures.add(res.status() + ' ' + res.url())
  })
}
const queue = Object.keys(pages).concat(['request'])
// Some editorial titles use spans inside links.
const titles = [
  'h1, h2, h3, h4, h5, h6',
  '.features > * > span:nth-of-type(2)',
  '.topics span:nth-child(2)',
  '.section-how span:nth-child(2)',
  '.section-approach span:first-child',
  '.section-next a > span > span',
  '.section-journal a:not(:has(.image-crop)) span:first-child',
  '.symptom-links a span:first-child',
  '.prose > a span:first-child',
].join(', ')
async function inspect() {
  const page = await context.newPage()
  listen(page)
  while (queue.length) {
    const slug = queue.shift()
    await page.goto(slug === 'index' ? '/' : '/' + slug)
    await page.evaluate(() => document.fonts.ready)
    // Expected CSS pixels from the original "Hormone therapy for men." panel.
    for (const [width, height, expected] of [
      [1440, 900, 65.025],
      [820, 955, 37.2895],
      [390, 844, 35.139],
      [320, 675, 27.2],
    ]) {
      await page.setViewportSize({ width, height })
      const report = await page.evaluate(
        ({ titles, expected }) => {
          const header = document.querySelector('header.topbar')
          const bar = header.getBoundingClientRect()
          const height = innerWidth <= 760 ? 42 : 0.7 * Math.min(92, Math.max(72, innerWidth * 0.0565))
          const flush =
            getComputedStyle(header).position === 'fixed' &&
            bar.top === 0 &&
            bar.left === 0 &&
            bar.right === document.documentElement.clientWidth &&
            Math.abs(bar.height - height) < 0.03
          const banner = document.querySelector('main .page-heading')
          const strip = banner ?? document.querySelector('#featured')
          const rect = strip.getBoundingClientRect()
          const title = banner?.querySelector('h1')
          const stripFits =
            rect.height === 119 &&
            (!banner ||
              (Math.abs(rect.top + scrollY - bar.bottom) < 0.05 &&
                title.getBoundingClientRect().bottom <= rect.bottom &&
                title.scrollWidth <= title.clientWidth + 1))
          const incorrectSizes = [...document.querySelectorAll(titles)]
            .filter((el) => {
              let size = expected
              if (el.matches('.page-heading[data-long] h1')) {
                const actual = parseFloat(getComputedStyle(el).fontSize)
                return actual < 21 || actual > expected + 0.02
              }
              if (
                el.matches(
                  '.features > * > span:nth-of-type(2), .section-journal a:not(:has(.image-crop)) span:first-child',
                )
              )
                size = expected * 0.5
              if (el.closest('.page-index .feature-row')) size = Math.max(16, expected * 0.4)
              if (el.matches('.places-intro h2')) size = expected * 0.5
              if (
                el.matches(
                  '.steps-list span:nth-child(2), .page-index #journal > div:first-child a > span:first-child',
                )
              )
                size = Math.max(16, expected * 0.5)
              return Math.abs(parseFloat(getComputedStyle(el).fontSize) - size) > 0.02
            })
            .map((el) => [el.textContent.slice(0, 40), getComputedStyle(el).fontSize])
          const font = getComputedStyle(document.body).fontFamily
          const mixedFonts = [...document.querySelectorAll('main *, header *, footer *, #site-menu *')]
            .filter(
              (el) =>
                el.matches('button, input, textarea, summary') ||
                [...el.childNodes].some(
                  (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim(),
                ),
            )
            .filter((el) => getComputedStyle(el).fontFamily !== font)
            .map((el) => el.tagName + ' ' + el.className)
          const buttons = document.querySelectorAll(
            'button, [role="button"], .button, .pill, .text-link, a.circle, .play-mark, [data-button]',
          )
          const incorrectButtons = [...buttons]
            .filter((el) => {
              if (!el.offsetWidth) return false
              const icon = el.matches('.circle, .play-mark, [data-icon-button]')
              const menuToggle = el.matches('.menu-toggle')
              const sceneNav = el.closest('.scene-controls')
              const fluid = menuToggle || el.closest('.care-actions,.intro-actions')
              const width = sceneNav ? null : icon ? 40 : !fluid && innerWidth >= 1280 ? 225 : null
              const style = getComputedStyle(el)
              return (
                style.borderRadius !== '0px' ||
                (style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.borderWidth !== '0px') ||
                el.offsetHeight !== (sceneNav ? 44 : 40) ||
                el.offsetWidth > 225 ||
                (menuToggle && el.offsetWidth <= 40) ||
                (width !== null && el.offsetWidth !== width) ||
                el.scrollWidth > el.clientWidth + 1
              )
            })
            .map((el) => [el.className, el.textContent.slice(0, 32), el.offsetWidth, el.offsetHeight])
          const els = [...document.querySelectorAll('header, main *, footer *')].filter((el) => {
            const rect = el.getBoundingClientRect()
            return (
              rect.width &&
              rect.height &&
              (rect.left < -2 || rect.right > innerWidth + 2) &&
              !el.closest('table,.stage,.mobile-menu,dialog')
            )
          })
          return {
            flush,
            stripFits,
            total: document.body.scrollWidth,
            heading: document.querySelectorAll('h1').length,
            usesInter: /inter/i.test(font) && font.includes('sans-serif'),
            mixedFonts,
            incorrectSizes,
            incorrectButtons,
            examples: els
              .slice(0, 3)
              .map((el) => el.tagName + ' ' + el.className + ' ' + el.textContent.slice(0, 25)),
          }
        },
        { titles, expected },
      )
      if (
        !report.flush ||
        !report.stripFits ||
        report.total > width + 1 ||
        report.heading !== 1 ||
        !report.usesInter ||
        report.mixedFonts.length ||
        report.incorrectSizes.length ||
        report.incorrectButtons.length
      )
        failures.add(slug + ' ' + width + ' ' + JSON.stringify(report))
    }
  }
  await page.close()
}

async function checkStepReel(page) {
  const visual = page.locator('#how .step-reel')
  const photos = visual.locator('.step-photos img')
  const list = page.locator('#how .steps-list')
  const rows = list.locator(':scope > div')
  assert.equal(await rows.count(), 6)
  assert.equal(await photos.count(), 6)
  const { pin, travel } = await page.locator('#how').evaluate((section) => {
    const stage = section.querySelector('.steps-stage')
    const box = section.getBoundingClientRect()
    return {
      pin: scrollY + box.top - parseFloat(getComputedStyle(stage).top),
      travel: box.height - stage.getBoundingClientRect().height,
    }
  })
  assert.ok(travel > 0)
  async function at(step) {
    // Keep both endpoint screenshots inside the sticky range when layout lands on fractional pixels.
    const top = Math.max(Math.ceil(pin), Math.min(Math.floor(pin + travel), pin + (travel * step) / 5))
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        ),
    )
  }
  await at(0)
  await visual.waitFor()
  await photos.evaluateAll((images) => Promise.all(images.map((image) => image.decode())))
  const box = await visual.boundingBox()
  const frameBox = await visual.locator('.step-photos').boundingBox()
  const { width, height } = page.viewportSize()
  assert.ok(box.y >= 0 && box.y + box.height <= height && box.x >= 0 && box.x + box.width <= width)
  assert.ok(frameBox.width > width * 0.25 && Math.abs(frameBox.width / frameBox.height - 2.35) < 0.02)
  const capture = async () => page.screenshot({ clip: await visual.boundingBox() })
  const start = await capture()
  await page.waitForTimeout(250)
  assert.ok(start.equals(await capture()), 'Step photos should hold while scrolling stops')
  const frames = new Map()
  for (let i = -10; i <= 10; i++) {
    const step = 5 - Math.abs(i) / 2
    await at(step)
    const { visible, fill, marker } = await list.evaluate((el) => {
      const top = document.querySelector('header.topbar').getBoundingClientRect().bottom
      const visible = [...el.children].every((row) => {
        const box = row.getBoundingClientRect()
        return box.height > 0 && box.top >= top - 1 && box.bottom <= innerHeight + 1
      })
      const first = el.firstElementChild
      const distance = el.lastElementChild.offsetTop - first.offsetTop
      return {
        visible,
        fill: new DOMMatrix(getComputedStyle(el, '::after').transform).m22,
        marker: new DOMMatrix(getComputedStyle(first, '::after').transform).m42 / distance,
      }
    })
    assert.ok(visible, 'All six steps must remain visible at ' + step)
    assert.ok(Math.abs(fill - step / 5) <= 1 / travel + 0.0001, 'Timeline out of sync at ' + step)
    assert.ok(Math.abs(marker - fill) < 0.003, 'Marker detached from the line at ' + step)
    const frame = await capture()
    if (i > 0) assert.ok(frame.equals(frames.get(step)), 'Reverse path changed at ' + step)
    frames.set(step, frame)
    const opacity = await photos.evaluateAll((images) =>
      images.map((img) => Number(getComputedStyle(img).opacity)),
    )
    if (Number.isInteger(step)) {
      assert.ok(await rows.nth(step).evaluate((el) => el.hasAttribute('data-current')))
      assert.equal(await rows.nth(step).getAttribute('aria-current'), 'step')
      assert.equal(await visual.locator('.step-count').textContent(), '0' + (step + 1) + ' / 06')
      assert.deepEqual(
        opacity,
        opacity.map((_, i) => Number(i === step)),
      )
    } else {
      assert.equal(opacity[Math.floor(step)], 1)
      assert.ok(Math.abs(opacity[Math.ceil(step)] - 0.5) < 0.04, 'Missing dissolve at ' + step)
    }
  }
  assert.equal(new Set([...frames.values()].map((f) => f.toString('base64'))).size, 11)
}

async function checkButtonMotion(page) {
  await page.waitForSelector('.page-index[data-motion]', { state: 'attached' })
  const consult = await page.waitForSelector('.topbar .nav-consult')
  await consult.evaluate((el) => el.addEventListener('click', (e) => e.preventDefault(), { once: true }))
  const probe = await page.evaluateHandle(() => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = 'New button'
    button.style.cssText = 'position:fixed;top:100px;left:20px;z-index:100'
    return document.body.appendChild(button)
  })
  for (const control of [consult, probe]) {
    const dimensions = await control.evaluate((el) => {
      const css = getComputedStyle(el)
      return [el.offsetWidth, el.offsetHeight, css.borderRadius, css.textTransform]
    })
    assert.deepEqual(dimensions, [225, 40, '0px', 'uppercase'])
    const resting = await control.evaluate((el) => {
      const fill = getComputedStyle(el, '::before')
      return [fill.backgroundColor, fill.transitionDuration, new DOMMatrix(fill.transform).m42 > 0]
    })
    assert.deepEqual(resting, ['rgb(143, 191, 163)', '0.55s', true])
    await control.hover()
    await page.waitForFunction((el) => {
      const transform = getComputedStyle(el, '::before').transform
      return transform === 'none' || new DOMMatrix(transform).m42 === 0
    }, control)
    await page.mouse.down()
    assert.equal(await control.evaluate((el) => !!el.querySelector('.button-ripple')), true)
    await page.waitForFunction((el) => parseFloat(getComputedStyle(el).scale) === 0.975, control)
    await page.mouse.up()
  }
  await page.waitForFunction((el) => !el.querySelector('.button-ripple'), probe)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.down()
  assert.ok(
    await probe.evaluate((el) => {
      const duration = getComputedStyle(el, '::before').transitionDuration
      return (
        parseFloat(duration) < 0.001 &&
        ['none', '1'].includes(getComputedStyle(el).scale) &&
        !el.querySelector('.button-ripple')
      )
    }),
  )
  await page.mouse.up()
  await probe.evaluate((el) => el.remove())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
}

async function checkMedia(width) {
  const page = await context.newPage()
  listen(page)
  page.setDefaultTimeout(8000)
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
  await page.goto('/')
  const portraits = await page.evaluate(async () => {
    await document.querySelector('.portrait').decode()
    return performance
      .getEntriesByType('resource')
      .map((r) => r.name)
      .filter((name) => /\/media\/banners\/portrait(?:-(?:center|blue))?\./.test(name))
  })
  assert.equal(portraits.length, 1, 'Load only the matching hero portrait')
  assert.match(portraits[0], /\/portrait\.[a-f0-9]+\.\d+\.avif$/)
  if (width === 1440) await checkButtonMotion(page)
  const questions = page.locator('#journal > div:first-child > div:nth-child(2)')
  assert.equal(await questions.getByRole('link', { name: /\?$/ }).count(), 4)
  assert.equal(await questions.getByRole('link', { name: /The Evidence/ }).count(), 0)
  for (const section of ['doctor', 'journal']) {
    const row = page.locator(`.page-index #${section} .feature-row`)
    await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const cards = await row.locator(':scope > a').evaluateAll((links) =>
      links.map((link) => {
        const image = link.querySelector('.image-crop').getBoundingClientRect()
        const title = link.querySelector(':scope > span:nth-of-type(2)').getBoundingClientRect()
        return {
          top: image.top,
          width: image.width,
          below: title.top >= image.bottom && Math.abs(title.left - image.left) < 1,
        }
      }),
    )
    assert.equal(cards.length, 3)
    assert.ok(
      cards.every(
        (card) => card.below && card.top === cards[0].top && Math.abs(card.width - cards[0].width) < 1,
      ),
    )
    assert.equal(await row.evaluate((node) => node.scrollWidth > node.clientWidth), width === 390)
  }
  await checkStepReel(page)
  const strip = page.locator('#featured')
  await strip.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForSelector('#featured[data-visible]')
  assert.equal((await strip.boundingBox()).height, 119)
  const locations = page.locator('.places-intro')
  assert.equal((await locations.boundingBox()).height, (await strip.boundingBox()).height)
  assert.ok(
    await locations
      .locator('h2')
      .evaluate(
        (el) =>
          el.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)) &&
          el.scrollWidth <= el.clientWidth + 1,
      ),
    'Locations must fit on a single line',
  )
  const maps = locations.getByRole('link')
  assert.equal(await maps.count(), 2)
  for (const [i, link] of (await maps.all()).entries()) {
    const address = await page.locator('.places-list .place p').nth(i).innerText()
    const url = new URL(await link.getAttribute('href'))
    assert.equal(url.origin + url.pathname, 'https://www.google.com/maps/search/')
    assert.equal(url.searchParams.get('query'), address.split('\n').slice(0, 2).join(', '))
    assert.equal(await link.getAttribute('target'), '_blank')
    assert.ok(await link.locator('svg').isVisible())
  }
  assert.equal(await strip.getByRole('link').count(), 5)
  const track = strip.locator('.press-track')
  const animation = await track.evaluate((el) => {
    const style = getComputedStyle(el)
    return [style.animationDuration, style.animationTimingFunction, style.animationPlayState]
  })
  assert.deepEqual(animation, ['38s', 'linear', 'running'])
  const toggle = page.locator('.motion-toggle')
  await toggle.evaluate((button) => button.click())
  await page.waitForSelector('.stage[data-paused]', { state: 'attached' })
  assert.equal(await track.evaluate((el) => getComputedStyle(el).animationName), 'none')
  await toggle.evaluate((button) => button.click())
  await page.waitForSelector('.stage:not([data-paused])', { state: 'attached' })
  await strip.locator('.press-logos').hover()
  assert.equal(await track.evaluate((el) => getComputedStyle(el).animationPlayState), 'paused')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await track.evaluate((el) => getComputedStyle(el).animationName), 'none')
  assert.equal(await strip.locator('.press-set:visible').count(), 1)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/journal')
  for (const id of ['pam', 'antonio']) {
    const player = page
      .locator('.recording-player')
      .filter({ has: page.locator('video[src*="/' + id + '."]') })
    await player.locator('.recording-cover').click()
    await page.waitForFunction(() => document.querySelector('dialog[open] video')?.currentTime > 0)
    await player.getByRole('button', { name: 'Close video' }).click()
    await page.waitForFunction(() => [...document.querySelectorAll('dialog video')].every((v) => v.paused))
  }
  for (const slug of Object.keys(pages).filter((key) => key.startsWith('video-'))) {
    await page.goto('/' + slug)
    const cover = page.locator('.section-recording .recording-cover')
    await cover.locator('img').evaluate((img) => img.decode())
    const rect = await cover.boundingBox()
    assert.ok(Math.abs(rect.width / rect.height - 2.35) < 0.02)
    await cover.click()
    await page.waitForFunction(() => document.querySelector('.section-recording video')?.currentTime > 0)
    assert.equal(
      await page.locator('.section-recording video').evaluate((v) => getComputedStyle(v).objectFit),
      'contain',
    )
  }
  console.log(width, 'responsive portrait, video covers, portrait stories and recordings passed')
  await page.close()
}

try {
  await Promise.all([inspect(), inspect(), inspect()])
  console.log('Checked 52 pages at four viewport sizes', [...failures])
  await checkMedia(390)
  await checkMedia(1440)
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  listen(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Watch film' }).click()
  await page.waitForFunction(() => document.querySelector('.film-modal video')?.currentTime > 0)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => document.querySelector('.film-modal video')?.paused)
  const chapters = page.locator('.scene-controls .path-copy')
  async function checkPath(name) {
    await chapters.getByRole('button', { name, exact: true, pressed: true }).waitFor()
    await page.locator('.scrubber[aria-valuetext="' + name + '"]').waitFor()
  }
  const wheel = Math.round(page.viewportSize().height * 0.85)
  await page.mouse.wheel(0, wheel)
  await checkPath('The visit')
  assert.equal((await page.locator('header.topbar').boundingBox()).y, 0)
  assert.equal(await page.locator('.cinemascope canvas').count(), 1)
  await page.locator('.cinemascope canvas[data-frame]:not([data-frame="0"])').waitFor()
  await page.waitForSelector('#visit:not([inert])')
  await page.mouse.wheel(0, -wheel)
  await page.waitForSelector('.intro:not([inert])')
  await page.locator('.cinemascope canvas[data-frame="0"]').waitFor()
  await checkPath('Dr. Asandra')
  await page.getByLabel('Next scene').click()
  await checkPath('The visit')
  await chapters.getByRole('button', { name: 'Women', exact: true }).click()
  await checkPath('Women')
  await chapters.getByRole('button', { name: 'Longevity', exact: true }).click()
  await checkPath('Longevity')
  await page.getByLabel('Previous scene').click()
  await checkPath('Men')
  const men = page.locator('.panels article:not([inert])')
  const topics = men.getByRole('button', { name: 'Topics' })
  assert.equal(await topics.getAttribute('aria-expanded'), 'false')
  await topics.click()
  assert.equal(await topics.getAttribute('aria-expanded'), 'true')
  await men.getByRole('link', { name: 'Andropause' }).click()
  await page.waitForURL('**/men-andropause')
  const openMenu = page.getByLabel('Open menu')
  const menu = page.locator('#site-menu')
  const desktop = menu.locator('.desktop-menu')
  await openMenu.click()
  await desktop.locator('a[href="/men-andropause"][aria-current="page"]').waitFor()
  await desktop.locator(':scope > li > a[href="/dr-asandra"]').hover()
  await desktop.locator('a[href="/care-team"]').waitFor()
  assert.equal(await desktop.locator(':scope > li > a').count(), 6)
  await desktop.locator(':scope > li > a[href="/longevity"]').hover()
  await desktop.locator('a[href="/peptides-sermorelin"]').waitFor()
  await desktop.locator(':scope > li > a[href="/women"]').hover()
  await desktop.locator('a[href="/women-bhrt"]').click()
  await page.waitForURL('**/women-bhrt')
  await menu.waitFor({ state: 'hidden' })
  await page.locator('.prose summary').first().click()
  assert.equal(await page.locator('.prose details[open]').count(), 1)
  await page.goto('/journal')
  const topicFilters = page.getByRole('search')
  await topicFilters.locator('label').filter({ hasText: 'Women' }).click()
  assert.ok(await topicFilters.getByRole('radio', { name: 'Women', exact: true }).isChecked())
  await page.getByRole('button', { name: 'Clear all' }).click()
  assert.ok(await topicFilters.getByRole('radio', { name: 'All' }).isChecked())
  await page.locator('#jq').fill('normal labs')
  const result = page
    .getByRole('region', { name: 'Search results' })
    .locator('a[href="/longevity-diagnostics#faq-2"]')
    .first()
  const searchTitleSize = await result
    .locator('span:nth-child(2)')
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  const journalTitleSize = await page
    .locator('h1')
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  assert.ok(Math.abs(searchTitleSize - journalTitleSize * 0.5) < 0.02)
  await result.click()
  await page.waitForSelector('#faq-2[open]')
  await page.setViewportSize({ width: 390, height: 844 })
  const mobile = menu.locator('.mobile-menu')
  await openMenu.click()
  await mobile.locator('a[href="/longevity-diagnostics"][aria-current="page"]').waitFor()
  await mobile.locator('summary').filter({ hasText: 'Women' }).click()
  await mobile.locator('a[href="/women-bhrt"]').waitFor()
  await mobile.locator('summary').filter({ hasText: 'Men', hasNotText: 'Women' }).click()
  await mobile.locator('a[href="/men-trt"]').waitFor()
  assert.equal(await mobile.locator('details[open]').count(), 1)
  await page.keyboard.press('Escape')
  await menu.waitFor({ state: 'hidden' })
  assert.equal(await openMenu.getAttribute('aria-expanded'), 'false')
  assert.ok(await openMenu.evaluate((el) => el === document.activeElement))
  await openMenu.click()
  await mobile.locator('summary').filter({ hasText: 'Dr. Asandra' }).click()
  await mobile.locator('a[href="/locations"]').click()
  await page.waitForURL('**/locations')
  await menu.waitFor({ state: 'hidden' })
  await page.goto('/request?topic=Low%20testosterone')
  await page.waitForSelector('input[name="topic"]:checked', { state: 'attached' })
  assert.equal(await page.locator('input[name="topic"]:checked').inputValue(), 'Low testosterone')
  await page.locator('form button[type="submit"]').click()
  await page.waitForSelector('input[aria-invalid="true"]', { state: 'attached' })
  // The lower story is a second scroll-driven sequence, with direct navigation.
  await page.goto('/')
  await page
    .locator('#words')
    .evaluate((el) => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top, behavior: 'instant' }))
  await page.waitForFunction(() =>
    document.querySelector('.review-controls span').textContent.startsWith('01'),
  )
  await page.getByLabel('Next review').click()
  await page.waitForFunction(() =>
    document.querySelector('.review-controls span').textContent.startsWith('02'),
  )
  await page.waitForTimeout(700)
  await page.getByLabel('Previous review').click()
  await page.waitForFunction(() =>
    document.querySelector('.review-controls span').textContent.startsWith('01'),
  )
  await page.waitForTimeout(700)
  await page
    .locator('.places-list .place')
    .last()
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForSelector('.place:nth-child(3)[data-current]')
  await page
    .locator('.places-list .place')
    .first()
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForSelector('.place:first-child[data-current]')
  assert.ok(
    await page
      .locator('.menu-toggle')
      .evaluate((el) => el.getBoundingClientRect().right <= document.documentElement.clientWidth),
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const movingFrames = []
  page.on('request', (request) => {
    if (/\/journey\/.*\.webp$/.test(new URL(request.url()).pathname)) movingFrames.push(request.url())
  })
  await page.goto('/')
  await page.waitForSelector('.stage[data-stacked] .panels article:not([inert])')
  await page.waitForSelector('.step-reel', { state: 'hidden' })
  assert.equal(await page.locator('.panels article:not([inert])').count(), 3)
  assert.deepEqual(movingFrames, [], 'Reduced motion should only request stills')
  console.log(
    'Film, scene navigation, treatments, menus, FAQ, Journal, reviews, step photos, locations and reduced motion passed.',
  )
  assert.deepEqual([...failures], [])
} finally {
  await browser.close()
}
