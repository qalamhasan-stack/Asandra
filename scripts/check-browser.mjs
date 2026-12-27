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
  '.steps-list span:nth-child(2),.page-index .questions a > span:first-child',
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
          const strip = banner ?? document.querySelector('.cinemascope')
          const rect = strip.getBoundingClientRect()
          const title = banner?.querySelector('h1')
          const stripFits = banner
            ? rect.height === 119 &&
              Math.abs(rect.top + scrollY - bar.bottom) < 0.05 &&
              title.getBoundingClientRect().bottom <= rect.bottom &&
              title.scrollWidth <= title.clientWidth + 1
            : innerWidth <= 350 && !document.querySelector('.scene-controls').offsetHeight
              ? Math.abs(rect.width / rect.height - 2.35) < 0.002
              : rect.left === 0 && rect.top === 0 && rect.right === innerWidth && rect.bottom === innerHeight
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
              if (el.matches('.practice h2,.practice h3') && innerWidth > innerHeight && innerWidth > 670)
                size = Math.min(expected, innerWidth * 0.044)
              if (el.matches('.steps-list span:nth-child(2), .page-index .questions a > span:first-child'))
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

async function openChapter(page, name, index) {
  await page.getByRole('button', { name: 'All chapters' }).click()
  const menu = page.getByRole('dialog', { name: 'All chapters' })
  assert.equal(await menu.locator('.film-grid button').count(), 12)
  await menu.locator('.film-grid button').filter({ hasText: name }).click()
  await page.waitForSelector('.stage[data-scene="' + index + '"]')
  await page.waitForFunction(() => {
    const c = document.querySelector('.cinemascope canvas')
    return c.dataset.frame === c.dataset.target && c.width >= 1880
  })
  const { width, height } = page.viewportSize()
  assert.deepEqual(await page.locator('.cinemascope').boundingBox(), { x: 0, y: 0, width, height })
  assert.ok(
    await page.locator('.scene-controls').evaluate((el) => {
      const box = el.getBoundingClientRect()
      return (
        box.height > 0 &&
        box.bottom <= innerHeight &&
        getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)'
      )
    }),
    'Chapter controls should overlay the full-screen film',
  )
}

async function checkStudio(page) {
  await openChapter(page, 'Physician', 5)
  await page
    .getByRole('link', { name: /About Dr. Asandra/ })
    .first()
    .waitFor()
  for (const [name, index, button] of [
    ['Media', 6, 'Watch interviews'],
    ['Journal', 16, 'Explore topics'],
  ]) {
    await openChapter(page, name, index)
    const trigger = page.getByRole('button', { name: button })
    await trigger.click()
    const collection = page.getByRole('dialog', { name: button })
    assert.equal(await collection.locator('.feature-row > a').count(), 3)
    if (index === 6) assert.equal(await collection.locator('#featured a').count(), 5)
    else assert.equal(await collection.locator('.questions a').count(), 4)
    await collection.locator('img').evaluateAll((images) => Promise.all(images.map((i) => i.decode())))
    assert.ok(await collection.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    assert.ok(
      await collection
        .locator('.image-crop img')
        .evaluateAll(
          (images) =>
            images.length === 3 &&
            images.every(
              (img) =>
                getComputedStyle(img).objectFit === 'cover' && Math.abs(img.width / img.height - 2.35) < 0.03,
            ),
        ),
    )
    await page.keyboard.press('Escape')
    await collection.waitFor({ state: 'hidden' })
    assert.ok(await trigger.evaluate((b) => document.activeElement === b))
  }
  await openChapter(page, 'Your care', 7)
  assert.equal(await page.locator('.steps-list > div').count(), 6)
  for (let i = 0; i < 6; i++) {
    if (i) await page.getByLabel('Next step', { exact: true }).click()
    await page.locator('.steps-list > div[aria-current=step]').nth(0).waitFor()
    await page.waitForSelector('.stage[data-scene="' + (7 + i) + '"]')
    await page.waitForFunction(
      (i) => document.querySelector('.cinemascope canvas').dataset.frame === String(528 + i * 24),
      i,
    )
    assert.equal(await page.locator('.steps-list > div:visible').count(), 1)
  }
  await openChapter(page, 'Reviews', 13)
  for (const [name, index] of [
    ['Next review', 14],
    ['Previous review', 13],
  ]) {
    await page.getByLabel(name).click()
    await page.waitForSelector('.stage[data-scene="' + index + '"]')
    assert.equal(await page.locator('#words figure:visible').count(), 1)
  }
  await openChapter(page, 'Locations', 17)
  const maps = page.locator('.place .office-map')
  assert.equal(await maps.count(), 2)
  for (const [i, link] of (await maps.all()).entries()) {
    const address = await page.locator('.place p').nth(i).innerText()
    const url = new URL(await link.getAttribute('href'))
    assert.equal(url.origin + url.pathname, 'https://www.google.com/maps/search/')
    assert.equal(url.searchParams.get('query'), address.split('\n').slice(0, 2).join(', '))
    assert.equal(await link.getAttribute('target'), '_blank')
    await page.getByLabel('Next location').click()
    await page.waitForSelector('.stage[data-scene="' + (18 + i) + '"]')
  }
  await openChapter(page, 'Consult', 20)
  await page.locator('#consultation a[href="/request"]').waitFor()
  assert.equal(await page.locator('#consultation a[href^="tel:"]').count(), 2)
  const toggle = page.locator('.motion-toggle')
  await toggle.evaluate((b) => b.click())
  await page.locator('.stage[data-paused] .cinemascope > img').waitFor()
  assert.equal(await page.locator('.cinemascope canvas').isVisible(), false)
  await toggle.evaluate((b) => b.click())
  await page.waitForSelector('.cinemascope canvas[data-frame="896"]')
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
  await checkStudio(page)
  if (width === 390) {
    await openChapter(page, 'Journal', 16)
    for (const view of [
      { width: 844, height: 390 },
      { width, height: 844 },
    ]) {
      await page.setViewportSize(view)
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))),
      )
      await page.waitForFunction(() => {
        const c = document.querySelector('.cinemascope canvas')
        return c.dataset.frame === '744' && c.dataset.target === '744' && c.width >= 1880
      })
      assert.deepEqual(await page.locator('.cinemascope').boundingBox(), { x: 0, y: 0, ...view })
    }
    await openChapter(page, 'Dr. Asandra', 0)
  }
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
  async function checkPath(name) {
    await page
      .locator('.film-grid button[aria-current="step"]')
      .filter({ hasText: name })
      .waitFor({ state: 'attached' })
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
  await openChapter(page, 'Women', 2)
  await checkPath('Women')
  await openChapter(page, 'Longevity', 4)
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
  // Every destination remains accessible in normal reading order.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const movingFrames = []
  page.on('request', (request) => {
    if (/\/journey\/.*\.webp$/.test(new URL(request.url()).pathname)) movingFrames.push(request.url())
  })
  await page.goto('/')
  await page.waitForSelector('.stage[data-stacked] .panels article:not([inert])')
  const still = await page.locator('.cinemascope').boundingBox()
  assert.ok(Math.abs(still.width / still.height - 2.35) < 0.002)
  for (const [selector, count] of [
    ['.steps-list > div', 6],
    ['#words figure', 3],
    ['#locations .place', 3],
    ['#consultation', 1],
  ]) {
    assert.equal(await page.locator(selector + ':visible').count(), count)
  }
  assert.equal(await page.locator('.panels article:not([inert])').count(), 3)
  assert.deepEqual(movingFrames, [], 'Reduced motion should only request stills')
  console.log(
    'Film, scene navigation, treatments, menus, FAQ, Journal, reviews, care steps, locations and reduced motion passed.',
  )
  assert.deepEqual([...failures], [])
} finally {
  await browser.close()
}
