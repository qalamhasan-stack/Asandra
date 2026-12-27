// Offline authoring: node scripts/pack-journey.mjs <edit.json>
// The edit lists relative frame paths, zero-based chapter stops and optional
// names for the web assets and manifest. It does not ship to browsers.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import sharp from 'sharp'

const edit = process.argv[2]
if (!edit || edit === '--help') {
  console.log('Usage: node scripts/pack-journey.mjs <edit.json>')
  process.exit(edit ? 0 : 1)
}

const { frames, stops, stem: name = 'coast', manifest = 'journey' } = JSON.parse(readFileSync(edit, 'utf8'))
if (!['journey', 'studio'].includes(manifest)) throw new Error('Unknown journey manifest.')
if (typeof name !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(name)) {
  throw new Error('Expected a filename stem containing only letters, numbers, underscores and hyphens.')
}
const chapters = manifest === 'journey' ? 5 : 17
if (!Array.isArray(frames) || frames.length < chapters) throw new Error('Not enough frames for the chapters.')
const count = frames.length
if (
  !Array.isArray(stops) ||
  stops.length !== chapters ||
  stops[0] !== 0 ||
  stops.at(-1) !== count - 1 ||
  stops.some((frame, i) => !Number.isInteger(frame) || (i > 0 && frame <= stops[i - 1]))
) {
  throw new Error(`Expected ${chapters} increasing chapter stops from 0 to ${count - 1}.`)
}

const tiers = [
  { width: 752, height: 320, quality: 72, across: 2, step: 1 },
  { width: 1504, height: 640, quality: 78, across: 2, step: 1 },
  { width: 470, height: 200, quality: 65, across: 4, step: 8 },
]
const hash = createHash('sha256').update(JSON.stringify({ stops, tiers, sharp: sharp.versions.sharp }))
for (const [i, file] of frames.entries()) {
  if (typeof file !== 'string' || isAbsolute(file) || !/\.(png|jpe?g|webp)$/i.test(file)) {
    throw new Error('Expected a relative PNG, JPEG or WebP path at frame ' + i + '.')
  }
  const bytes = readFileSync(file)
  hash.update(bytes.length + ':').update(bytes)
}
const stem = name + '-' + hash.digest('hex').slice(0, 12)
const base = 'public/journey/' + stem
mkdirSync('public/journey', { recursive: true })

// All resolutions use the same 2.35:1 crop. Preserve row-major offsets at
// the tail of each tier by extending the final image to fill unused cells.
function resize(index, width, height) {
  return sharp(frames[Math.min(index, count - 1)])
    .autoOrient()
    .resize(width, height)
    .toColourspace('srgb')
    .removeAlpha()
}

for (const { width, height, quality, across, step } of tiers) {
  const size = across * across
  const samples = Math.ceil((count - 1) / step) + 1
  const label = step === 1 ? width : 'overview'
  for (let group = 0; group * size < samples; group++) {
    const tiles = await Promise.all(
      Array.from({ length: size }, async (_, cell) => ({
        input: await resize((group * size + cell) * step, width, height)
          .raw()
          .toBuffer(),
        raw: { width, height, channels: 3 },
        left: (cell % across) * width,
        top: Math.floor(cell / across) * height,
      })),
    )
    await sharp({
      create: { width: width * across, height: height * across, channels: 3, background: '#081523' },
    })
      .composite(tiles)
      .removeAlpha()
      .webp({ quality, effort: 3 })
      .toFile(base + '-' + label + '-' + group + '.webp')
  }
  console.log(label, Math.ceil(samples / size), 'sheets')
}
for (const [i, index] of stops.entries()) {
  await resize(index, 940, 400)
    .png({ compressionLevel: 9 })
    .toFile(base + '-stop-' + i + '.png')
}

// Publish the index only after every file it references has been encoded.
mkdirSync('content', { recursive: true })
writeFileSync('content/' + manifest + '.json', JSON.stringify({ stem, count, stops }, null, 2) + '\n')
console.log('Packed', count, 'frames as', stem)
