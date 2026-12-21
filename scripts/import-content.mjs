/**
 * One-time migration of the saved site into editable local content.
 * Keep semantic blocks and inline emphasis. Layout, styling, scripts, and all
 * unrecognized attributes are discarded. Next renders the blocks as React.
 */
import { load } from 'cheerio'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, parse } from 'node:path'

const folder = process.argv[2] || 'scratch/original'
const chapters = ['women', 'men', 'longevity', 'dr-asandra']
const pages = {}
// Preserve the current art direction and its descriptions during a copy re-import.
const descriptions = new Map()
JSON.parse(readFileSync('content/pages.json', 'utf8'), (_, node) => {
  if (node?.tag === 'img') descriptions.set(node.attrs.src, node.attrs.alt)
  return node
})
const slotImages = {
  'Portrait: Andy': '/banners/beverly-desk.webp',
  'Portrait: Joe': '/banners/newport-desk.webp',
  'Video: Ali': '/covers/ali.webp',
}
const tags = new Set(
  'a div h1 h2 h3 h4 p ul ol li span em br strong img video figure blockquote figcaption table thead tr th tbody td details summary'.split(
    ' ',
  ),
)
const attributes = ['class', 'id', 'href', 'src', 'alt', 'poster', 'aria-label', 'aria-hidden', 'data-vlen']
const questions = {
  'My labs are normal': 'longevity-diagnostics#faq-2',
  'Am I too old': 'women-menopause#faq-2',
  'Will I be on it': 'women-menopause#faq-6',
  'Is TRT safe': 'men-trt#faq-1',
  'Are peptides safe': 'peptides#faq-1',
  'Which blood tests': 'longevity-diagnostics#faq-3',
}
for (const file of readdirSync(folder).filter((f) => f.endsWith('.html') && f !== 'request.html')) {
  const slug = file.slice(0, -5)
  const $ = load(readFileSync(join(folder, file)))
  const root = $('main')
  const title = $('title').text().split(' | ')[0]
  const home = slug === 'index'
  const chapter = chapters.includes(slug)
  if (slug === 'journal') root.children().first().empty()
  const toc = []
  const sections = []
  root.find('div:empty').remove()
  root.find('.prose > h2,.prose > h3').each((i, el) => {
    $(el).attr('id', 'section-' + (i + 1))
    toc.push({ id: $(el).attr('id'), text: $(el).text().trim() })
  })
  root.find('details').each((i, el) => {
    $(el).attr('id', 'faq-' + (i + 1))
  })
  root.find('a').each((_, a) => {
    const link = $(a)
    const video = link.find('img').attr('data-vhref')
    let url = video || link.attr('href')
    if (link.closest('#journal,#evidence').length || url === 'journal') {
      const question = Object.keys(questions).find((q) => link.text().startsWith(q))
      if (question) url = questions[question]
    }
    if (url === 'request' && ['longevity', 'peptides'].includes(slug))
      url += '?topic=Longevity%20and%20peptides'
    if (!url || url === '#') throw Error('Invalid destination on ' + slug)
    if (url === './') url = '/'
    else if (!/^(?:https:|tel:|#|\/)/.test(url)) url = '/' + url
    link.attr('href', url)
    if (url.startsWith('/request')) link.addClass('pill')
    if (link.find('img').length) link.parent().addClass('features')
    if (link.children('span').length === 4 && !link.children('img').length) link.parent().addClass('topics')
    if (link.children('span').length === 2 && link.closest('#place').length)
      link.parent().addClass('symptom-links')
  })
  root.find('img,video').each((_, el) => {
    for (const key of ['src', 'poster']) {
      const path = $(el).attr(key)
      if (path?.startsWith('assets/')) $(el).attr(key, '/' + path)
    }
  })
  root.find('div').each((_, el) => {
    const item = $(el)
    if (!item.children().length && item.text().trim() && !item.hasClass('slot')) item.addClass('label')
    if (item.children('span').length === 1 && item.children('a').length) item.addClass('read-next')
    if (item.children('figure').children('img').length) item.addClass('clinic-images')
  })
  root.find('.prose > span, .vgrid').prev('span').addClass('label')
  root.find('.prose > span').addClass('label')
  root
    .find(
      '#doctor > div > div:first-child > div:last-child > div:not(.label), #numbers > div > div:first-child',
    )
    .addClass('numbers')
  if (['women', 'men', 'longevity'].includes(slug))
    root
      .find('img')
      .first()
      .attr('src', slug + '.webp')
  root.find('#doctor img').first().attr('src', 'bio.webp')
  root.find('img').each((_, el) => {
    const name = parse($(el).attr('src')).name
    const src = ($(el).is('[data-vhref]') ? '/covers/' : '/banners/') + name + '.webp'
    $(el).attr({ src, alt: descriptions.get(src) ?? '' })
  })
  root.find('.slot').each((_, el) => {
    const src = slotImages[$(el).text().trim()]
    if (src) $(el).replaceWith($('<img>').attr({ src, alt: descriptions.get(src) ?? '' }))
  })
  root.find('video').each((_, el) => {
    $(el).attr('poster', '/covers/' + parse($(el).attr('src')).name + '.webp')
  })
  root.find('#doctor > div > div:first-child h2').html('Treat the patient,<br><em>not the number.</em>')
  root.find('#journal,#doctor,#press').find('.features').addClass('feature-row')
  root.find('#stories > div > div:nth-child(2)').addClass('features')
  root.find('#team > div > div:nth-child(2)').addClass('team-grid')
  root
    .find('#locations h3')
    .each((i, x) => $(x).wrapInner('<a href="/locations#section-' + (i + 2) + '"></a>'))
  if (!chapter && !home) {
    const img = root.find('.prose > img:first-child')
    if (img.length) root.children().first().children().first().append(img)
  }
  function blocks(list) {
    return list.flatMap((el) => {
      if (el.type === 'text') return el.data.trim() || el.data === ' ' ? [el.data] : []
      if (el.type !== 'tag') return []
      if (!tags.has(el.name)) throw Error('Unknown tag ' + el.name + ' on ' + slug)
      const attrs = {}
      for (const key of attributes) {
        if (el.attribs[key] != null) attrs[key === 'class' ? 'className' : key] = el.attribs[key]
      }
      const children = blocks(el.children)
      return [
        { tag: el.name, ...(Object.keys(attrs).length && { attrs }), ...(children.length && { children }) },
      ]
    })
  }
  root.children().each((i, el) => {
    const section = $(el)
    if (home && (i === 0 || i === 2)) return
    let kind = section.attr('id')
    if (!i) kind = chapter ? 'chapter' : slug === 'journal' ? 'search' : 'heading'
    else if (home && i === 1) kind = 'featured'
    else if (!kind) {
      if (section.children('.prose').length) kind = 'prose'
      else if (section.is('div')) kind = 'panorama'
      else if (section.find('.vgrid').length) kind = 'library'
      else if (section.find('video').length) kind = 'recording'
      else if (section.text().trim().startsWith('Featured in')) kind = 'press'
      else if (section.text().trim().startsWith('From the Journal')) kind = 'journal'
      else if (section.text().trim().startsWith('Next step')) kind = 'next'
    }
    if (!kind) throw Error('Unknown section ' + slug + ':' + i)
    const inner = section.children().first()
    const content = kind === 'panorama' || inner.hasClass('vgrid') ? section.contents() : inner.contents()
    sections.push({ kind, body: kind === 'search' ? [] : blocks(content.toArray()) })
  })
  pages[slug] = { title, toc, sections }
}
writeFileSync('content/pages.json', JSON.stringify(pages, null, 2) + '\n')
