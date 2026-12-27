// High-resolution stills for the same camera poses used in the travel sheets.
// Run after the two 3760px Blender passes documented in README.md.
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const manifest = async (name) => JSON.parse(await readFile('content/' + name + '.json', 'utf8'))
const coast = await manifest('journey')
const studio = await manifest('studio')
const file = (frame) => String(frame).padStart(4, '0') + '.png'
const sources = [
  'scratch/gallery-3760/0000.png',
  'scratch/gallery-3760/0072.png',
  ...coast.stops.slice(2).map((i) => 'Homepage PNG sequence/journey/' + file(i)),
  ...studio.stops.slice(1).map((i) => 'scratch/studio-3760/' + file(i)),
]
const frames = [...coast.stops, ...studio.stops.slice(1).map((i) => coast.count - 1 + i)]
const details = []
await mkdir('public/focus', { recursive: true })
for (const [i, source] of sources.entries()) {
  const { width, height } = await sharp(source).metadata()
  if (width < 1880 || Math.abs(width / height - 2.35) > 0.001) throw Error('Check dimensions of ' + source)
  async function encode(size, quality) {
    const data = await sharp(source).resize(size).webp({ quality, smartSubsample: true }).toBuffer()
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 12)
    const name = frames[i] + '-' + size + '-' + hash + '.webp'
    await writeFile('public/focus/' + name, data)
    return name
  }
  const full = await encode(width, 94)
  const small = width > 2200 ? await encode(1880, 92) : full
  details.push({ frame: frames[i], width, full, small, thumbnail: await encode(752, 87) })
}
await writeFile('content/details.json', JSON.stringify(details, null, 2) + '\n')
console.log('Encoded', details.length, 'high-resolution camera poses')
