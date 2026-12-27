// Offline master preparation. Run before render-gallery.py on a fresh checkout.
// After rendering, rerun with --edit to produce the shared website timeline.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const master = 'Homepage PNG sequence'
const inputs = { women: 120, 'cliff-path': 122, men: 76, 'path-shore': 122, longevity: 120 }
const number = (i) => String(i).padStart(4, '0') + '.png'
const path = (shot, i) => (shot === 'room' ? 'scratch/gallery-1504' : master + '/' + shot) + '/' + number(i)
const span = (shot, a, b) => Array.from({ length: b - a + 1 }, (_, i) => path(shot, a + i))

if (!process.argv.includes('--edit')) {
  for (const [shot, count] of Object.entries(inputs)) {
    mkdirSync(master + '/' + shot, { recursive: true })
    execFileSync('ffmpeg', [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-i',
      'media/motion/' + shot + '.mp4',
      '-an',
      '-vf',
      'crop=min(iw\\,ih*2.35):min(ih\\,iw/2.35),setsar=1',
      '-frames:v',
      String(count),
      '-start_number',
      '0',
      '-compression_level',
      '2',
      master + '/' + shot + '/%04d.png',
    ])
  }
  process.exit(0)
}

// Each adjacent pair shares one endpoint. The render's virtual image reaches
// the exact projection and source time of women/0042. Both travel clips were
// made from the frames immediately before and after them.
const moves = [
  { source: span('room', 0, 72), intervals: 64 },
  { source: [...span('room', 72, 132), ...span('women', 43, 71)], intervals: 80 },
  {
    source: [...span('women', 71, 119), ...span('cliff-path', 1, 120), ...span('men', 0, 24)],
    intervals: 112,
  },
  {
    source: [...span('men', 24, 75), ...span('path-shore', 1, 120), ...span('longevity', 0, 97)],
    intervals: 144,
  },
]

// Compare small luminance images. Combine visual change with elapsed time
// so a rack focus never consumes the entire travel and the coast can breathe.
async function pick(source, n) {
  let prev
  const change = []
  for (const path of source) {
    const plane = await sharp(path).resize(94, 40).greyscale().raw().toBuffer()
    if (prev) change.push(plane.reduce((sum, v, i) => sum + Math.abs(v - prev[i]), 0) / plane.length)
    prev = plane
  }
  const average = change.reduce((a, b) => a + b, 0) / change.length || 1
  const distance = [0]
  for (let i = 0; i < change.length; i++) {
    const window = change.slice(Math.max(i - 2, 0), i + 3)
    const energy = window.reduce((a, b) => a + b, 0) / window.length / average
    distance.push(distance.at(-1) + 0.42 + 0.58 * Math.min(energy, 3))
  }
  let last = 0
  const chosen = [source[0]]
  for (let i = 1; i < n; i++) {
    const target = (i * distance.at(-1)) / n
    let j = last + 1
    while (j < source.length - 1 - (n - i) && (distance[j] + distance[j + 1]) / 2 < target) j++
    chosen.push(source[j])
    last = j
  }
  chosen.push(source.at(-1))
  return chosen
}

const frames = [moves[0].source[0]]
const stops = [0]
for (const move of moves) {
  const chosen = await pick(move.source, move.intervals)
  if (frames.at(-1) !== chosen[0]) throw Error('Mismatched camera join')
  frames.push(...chosen.slice(1))
  stops.push(frames.length - 1)
}
mkdirSync(master + '/journey', { recursive: true })
for (const [i, file] of frames.entries()) copyFileSync(file, master + '/journey/' + number(i))
writeFileSync('scratch/journey-edit.json', JSON.stringify({ frames, stops }, null, 2) + '\n')
console.log(frames.length, 'frames. Reading positions', stops)
