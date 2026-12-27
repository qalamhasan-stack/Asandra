// Run against the server build or a published Version 3, including its base path.
// node scripts/check-practice.mjs http://127.0.0.1:3053/Asandra/v3/
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:3000/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
const routes = ['women', 'men', 'longevity']
const phones = ['tel:+14245428881', 'tel:+19492098317']

async function check(page, mobile) {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(20000)
  const button = (name) => page.getByRole('button', { name })
  const link = (name) => page.getByRole('link', { name, exact: true })
  const hrefs = (links) => links.evaluateAll((nodes) => nodes.map((a) => a.href.replace(/\/$/, '')))
  const careLinks = routes.map((slug) => new URL(slug, site).href)
  const response = await page.goto(site.href)
  assert.ok(response?.ok(), 'Unable to open ' + site.href)
  await page.locator('.practice-hero h1').waitFor()
  await page.locator('.practice-portrait img').evaluate((img) => img.decode())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))

  // The brand reveal is replayable at the top, and either menu trigger
  // interrupts it without trapping focus or overriding a visitor's scroll.
  const intro = page.locator('.signature')
  await intro.waitFor({ state: 'detached' })
  await link('AsandraMD home').click()
  await intro.waitFor()
  await intro.locator('img').evaluate((img) => img.decode())
  await page.waitForFunction(() => document.getAnimations().some((a) => a.animationName === 'signature-dock'))
  const menu = page.getByRole('dialog', { name: 'Menu' })
  const open = button('Open menu')
  await open.click()
  await menu.waitFor()
  await intro.waitFor({ state: 'detached' })
  if (!mobile) {
    await menu.getByRole('link', { name: 'Journal', exact: true }).hover()
    await menu
      .locator('.menu-photos [data-path="/journal"][data-active=true] img')
      .evaluate((img) => img.decode())
  }
  // Overview links are top-level destinations even before any expansion.
  const nav = menu.getByRole('navigation', { name: 'Main navigation' })
  const navLink = (name) => nav.getByRole('link', { name, exact: true })
  for (const name of ['Women', 'Men', 'Longevity', 'Treatments', 'How it works']) {
    await navLink(name).waitFor()
  }
  const links = await hrefs(nav.getByRole('link'))
  for (const href of careLinks) assert.ok(links.includes(href), 'Missing menu link ' + href)
  for (const [name, services] of [
    [
      'Women',
      ['women-perimenopause', 'women-menopause', 'women-symptoms', 'women-bhrt', 'women-testosterone'],
    ],
    ['Men', ['men-andropause', 'men-low-testosterone', 'men-trt', 'men-symptoms']],
    ['Longevity', ['longevity-diagnostics', 'peptides', 'peptides-sermorelin', 'peptides-glp-1']],
  ]) {
    const label = name === 'Longevity' ? 'Longevity treatments' : name + '’s health treatments'
    const toggle = nav.getByRole('button', { name: label, exact: true })
    await toggle.click()
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
    const items = nav.locator('.menu-care:visible a')
    assert.deepEqual(
      await hrefs(items),
      services.map((slug) => new URL(slug, site).href),
    )
    if (!mobile)
      await menu
        .locator('.menu-photos [data-path="/' + name.toLowerCase() + '"][data-active=true] img')
        .evaluate((img) => img.decode())
    await toggle.click()
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  }
  await page.keyboard.press('Escape')
  await menu.waitFor({ state: 'hidden' })

  assert.ok(await open.evaluate((el) => el === document.activeElement))
  assert.equal(await open.evaluate((el) => getComputedStyle(el).color), 'rgb(255, 255, 255)')
  await open.press('Enter')
  await menu.waitFor()
  await button('Close menu').click()
  await menu.waitFor({ state: 'hidden' })

  const player = page.locator('.practice-film video')
  await button(/Watch the film/).click()
  await player.waitFor()
  await page.waitForFunction(() => {
    const video = document.querySelector('.practice-film video')
    return !video.paused && video.currentTime > 0 && video.videoWidth > 0
  })
  await button('Close film').click()
  await player.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.querySelector('.practice-film video').paused)

  await link('Explore treatments').click()
  await page.waitForURL((url) => url.hash === '#treatments')
  await page.waitForFunction(() => {
    const heading = document.querySelector('#care-heading').getBoundingClientRect()
    return (
      heading.top >= document.querySelector('.practice-nav').getBoundingClientRect().bottom &&
      heading.bottom <= innerHeight
    )
  })
  assert.deepEqual(await hrefs(page.locator('.care-portraits a')), careLinks)

  const active = page.locator('.practice-reviews figure[aria-hidden=false] blockquote')
  const first = await active.innerText()
  assert.ok(first.trim())
  await button('Next review').click()
  assert.notEqual(await active.innerText(), first)
  await button('Previous review').click()
  assert.equal(await active.innerText(), first)

  await link('Consultation').click()
  await page.waitForURL((url) => url.pathname.replace(/\/$/, '') === site.pathname + 'request')
  const calls = page.locator('main[data-consultation] a[href^="tel:"]:visible')
  await calls.first().waitFor()
  assert.deepEqual([...new Set(await hrefs(calls))].sort(), phones)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(site.href)
  await intro.waitFor({ state: 'detached' })
  assert.deepEqual(
    await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.animationName?.startsWith('signature'))
        .map((a) => a.animationName),
    ),
    [],
  )
  await open.click()
  await menu.getByRole('link', { name: 'Patient stories' }).click()
  await page.waitForURL(
    (url) => url.hash === '#stories' && url.pathname.startsWith(site.pathname + 'journal'),
  )
  await menu.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => {
    const top = document.querySelector('#stories')?.getBoundingClientRect().top
    return top >= 0 && top < innerHeight / 2
  })
  for (const name of ['Women', 'Men']) {
    await open.click()
    await navLink(name).click()
    await page.waitForURL((url) => url.pathname.replace(/\/$/, '') === site.pathname + name.toLowerCase())
    await menu.waitFor({ state: 'hidden' })
    await page.locator('main h1').first().waitFor()
  }
  assert.deepEqual(errors, [])
  console.log(
    page.viewportSize().width +
      'px passed logo motion, menu, video, treatments, reviews, phone links and reduced motion',
  )
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const mobile = viewport.width < 980
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile })
    await check(page, mobile)
    await page.close()
  }
} finally {
  await browser.close()
}
