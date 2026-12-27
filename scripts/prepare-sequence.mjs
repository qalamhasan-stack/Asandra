// Offline authoring step. Keep native PNG frames for editing and publish
// four adjacent frames per WebP, so scrolling never seeks inside a video.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const shots = [
  { name: 'visit', file: 'media/video/film.mp4', start: 4.82, duration: 1.65, count: 48, width: 1280 },
  ...['women', 'men', 'longevity'].map((name) => ({
    name,
    file: 'media/motion/' + name + '.mp4',
    start: 0,
    duration: name === 'men' ? 3.17 : 5,
    count: name === 'men' ? 76 : 120,
    width: 1504,
  })),
]
const cinema = 2.35
const frames = 'Homepage PNG sequence'
const assets = 'public/sequence'
mkdirSync(assets, { recursive: true })
const sequence = []
for (const { name, file, start, duration, count, width } of shots) {
  const pool = frames + '/' + name
  const id = createHash('sha256')
    .update(readFileSync(file))
    .update(JSON.stringify({ start, duration, count, width, cinema }))
    .digest('hex')
    .slice(0, 10)
  const stem = name + '-' + id
  mkdirSync(pool, { recursive: true })
  execFileSync('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-ss',
    String(start),
    '-i',
    file,
    '-an',
    '-vf',
    'fps=' + count + '/' + duration + ',crop=min(iw\\,ih*2.35):min(ih\\,iw/2.35),setsar=1',
    '-frames:v',
    String(count),
    '-start_number',
    '0',
    '-compression_level',
    '2',
    pool + '/%04d.png',
  ])
  const path = (i) => pool + '/' + String(i).padStart(4, '0') + '.png'
  // A native still remains available if JavaScript, motion or the network is limited.
  await sharp(path(0))
    .resize(940, 400)
    .png({ compressionLevel: 9 })
    .toFile(assets + '/' + stem + '.png')
  for (const w of [752, width]) {
    const h = Math.round(w / cinema)
    for (let i = 0; i < count; i += 4) {
      const tiles = await Promise.all(
        [0, 1, 2, 3].map(async (j) => ({
          input: await sharp(path(i + j))
            .resize(w, h)
            .removeAlpha()
            .raw()
            .toBuffer(),
          raw: { width: w, height: h, channels: 3 },
          left: (j % 2) * w,
          top: Math.floor(j / 2) * h,
        })),
      )
      await sharp({ create: { width: w * 2, height: h * 2, channels: 3, background: '#081523' } })
        .composite(tiles)
        .removeAlpha()
        .webp({ quality: w < 800 ? 78 : 80, effort: 3 })
        .toFile(assets + '/' + stem + '-' + w + '-' + i / 4 + '.webp')
    }
  }
  sequence.push({ stem, count, width })
  console.log(name, count, 'PNG frames')
}
writeFileSync('content/sequence.json', JSON.stringify(sequence, null, 2) + '\n')
