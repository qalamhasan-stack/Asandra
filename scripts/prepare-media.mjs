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
const sources = {
  art: '/images',
  photos: '/assets/img',
  press: '/assets/logos',
  video: '/assets/video',
  brand: '/brand',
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
    const src = join('media', group, file)
    const hash = digest(readFileSync(src))
    const name = basename(file, extname(file))
    const key = prefix + '/' + file
    const item = (manifest[key] = {})
    function publish(filename) {
      const out = join(root, group, filename)
      keep.add(out)
      return out
    }
    if (['press', 'video'].includes(group) || file.endsWith('.svg')) {
      const out = publish(name + '.' + hash + extname(file))
      if (!existsSync(out)) copyFileSync(src, out)
      item.src = out.slice('public'.length)
      continue
    }
    const { width, height } = await sharp(src).metadata()
    Object.assign(item, { width, height, avif: {}, webp: {} })
    const hero = file === 'portrait.webp'
    const glass = file === 'glass.webp'
    const gradient = group === 'brand'
    const widths = gradient
      ? [1920]
      : [
          ...(hero ? [960, 1280] : glass ? [384, 640, 960] : [480, 800]).filter((w) => w < width * 0.91),
          width,
        ]
    for (const type of gradient ? ['webp'] : ['avif', 'webp']) {
      const options =
        type === 'avif'
          ? { quality: hero ? 61 : glass ? 52 : 55, effort: 4 }
          : { quality: hero ? 88 : gradient ? 85 : glass ? 79 : 82, alphaQuality: 83, effort: 5 }
      const id = digest(JSON.stringify({ hash, version, type, options, sharp: sharp.versions.sharp }))
      for (const w of widths) {
        const out = publish(name + '.' + id + '.' + w + '.' + type)
        item[type][w] = out.slice('public'.length)
        if (type === 'webp') item.src = item[type][w]
        if (!existsSync(out))
          jobs.push(async () => {
            const bytes = await sharp(src)
              .resize({ width: w, withoutEnlargement: true })
              [type](options)
              .toBuffer()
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
for (const group of Object.keys(sources)) {
  for (const file of readdirSync(join(root, group))) {
    const path = join(root, group, file)
    if (!keep.has(path) && /\.[\da-f]{16}\./.test(file)) unlinkSync(path)
  }
}
const output = 'content/media.generated.json'
const json = JSON.stringify(manifest, null, 2) + '\n'
if (!existsSync(output) || readFileSync(output, 'utf8') !== json) writeFileSync(output, json)
console.log('Prepared ' + keep.size + ' media files. ' + count + ' new image encodes.')
