// Preserve the original files in media/. Only content-addressed, browser-ready
// files are published. Reuse the encodes on subsequent local builds.
import { createHash } from 'node:crypto'
import {
  existsSync,
  readFileSync,
  readdirSync,
  mkdirSync,
  writeFileSync,
  copyFileSync,
  unlinkSync,
} from 'node:fs'
import { basename, extname, join } from 'node:path'
import sharp from 'sharp'

const root = 'public/media'
const focus = JSON.parse(readFileSync('content/photo-focus.json', 'utf8'))
const aspect = 2.35
const sources = {
  banners: '/banners',
  covers: '/covers',
  press: '/assets/logos',
  video: '/assets/video',
  hero: '/hero',
  brand: '/brand',
  art: '/art',
  photos: '/photos',
}
const version = '1'
const digest = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16)
const jobs = []
const keep = new Set()
const manifest = {}
for (const [group, prefix] of Object.entries(sources)) {
  mkdirSync(join(root, group), { recursive: true })
  for (const file of readdirSync('media/' + group).sort()) {
    if (!/\.(jpg|png|webp|svg|mp4)$/.test(file)) continue
    // The home and dialog players share the unedited practice film.
    if (group === 'hero' && file.endsWith('.mp4')) continue
    // These editorial portraits use their original vertical composition.
    if (group === 'art' && !['bio.webp', 'women.webp', 'men.webp', 'longevity.webp'].includes(file)) continue
    if (group === 'photos' && file !== 'portrait.jpg') continue
    // Keep the same editorial keys across editions, including the original portrait.jpg.
    const name = basename(file, extname(file))
    const alternate = join('media', 'v3', group, name + '.webp')
    const rebuilt = process.env.ASANDRA_VERSION !== '2' && existsSync(alternate)
    const src = rebuilt ? alternate : join('media', group, file)
    const hash = digest(readFileSync(src))
    const key = prefix + '/' + file
    const item = (manifest[key] = {})
    function publish(filename) {
      const out = join(root, group, filename)
      keep.add(out)
      return out
    }
    if (['press', 'video', 'hero'].includes(group) || file.endsWith('.svg')) {
      const out = publish(name + '.' + hash + extname(file))
      if (!existsSync(out)) copyFileSync(src, out)
      item.src = out.slice('public'.length)
      continue
    }
    const { width, height: originalHeight } = await sharp(src).metadata()
    const hero = name.startsWith('portrait') || (group === 'art' && name === 'bio')
    const gradient = group === 'brand'
    const height =
      gradient || group === 'art' || group === 'photos'
        ? originalHeight
        : Math.min(originalHeight, Math.round(width / aspect))
    const crop =
      height === originalHeight
        ? undefined
        : {
            left: 0,
            top: Math.round(((originalHeight - height) * (rebuilt ? 50 : (focus[name] ?? 50))) / 100),
            width,
            height,
          }
    Object.assign(item, { width, height, avif: {}, webp: {} })
    const widths = gradient
      ? [1920]
      : [...(hero ? [480, 768, 960, 1280] : [480, 800, 1280]).filter((w) => w < width * 0.91), width]
    for (const type of gradient ? ['webp'] : ['avif', 'webp']) {
      const options =
        type === 'avif'
          ? { quality: rebuilt ? 67 : hero ? 61 : 55, effort: 4 }
          : { quality: rebuilt ? 91 : hero ? 88 : gradient ? 85 : 82, alphaQuality: 83, effort: 5 }
      const id = digest(JSON.stringify({ hash, version, type, options, crop, sharp: sharp.versions.sharp }))
      for (const w of widths) {
        const out = publish(name + '.' + id + '.' + w + '.' + type)
        item[type][w] = out.slice('public'.length)
        if (type === 'webp') item.src = item[type][w]
        if (!existsSync(out))
          jobs.push(async () => {
            // Keep the full-width master intact when it already fits the frame.
            if (rebuilt && !crop && w === width && type === 'webp') {
              copyFileSync(src, out)
              return
            }
            const photo = sharp(src)
            if (crop) photo.extract(crop)
            const bytes = await photo.resize({ width: w, withoutEnlargement: true })[type](options).toBuffer()
            writeFileSync(out, bytes)
          })
      }
    }
  }
}
const count = jobs.length
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (jobs.length) await jobs.shift()()
  }),
)
// Collect stale renditions only in our generated tree, never source files.
for (const group of [...Object.keys(sources), 'motion']) {
  if (!existsSync(join(root, group))) continue
  for (const file of readdirSync(join(root, group))) {
    const path = join(root, group, file)
    if (!keep.has(path) && /\.[\da-f]{16}\./.test(file)) unlinkSync(path)
  }
}
const output = 'content/media.generated.json'
const json = JSON.stringify(manifest, null, 2) + '\n'
if (!existsSync(output) || readFileSync(output, 'utf8') !== json) writeFileSync(output, json)
console.log('Prepared ' + keep.size + ' media files. ' + count + ' new image encodes.')
