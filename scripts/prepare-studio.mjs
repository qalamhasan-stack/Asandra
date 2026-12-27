// Run from the project root after preparing the coast and rendering the studio.
import { execFileSync } from 'node:child_process'
import { constants, copyFileSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const stops = [0, 56, 96, 128, 152, 176, 200, 224, 248, 280, 296, 312, 344, 392, 416, 440, 496]
const number = (i) => String(i).padStart(4, '0') + '.png'
const frames = Array.from(
  { length: stops.at(-1) + 1 },
  (_, i) => 'Homepage PNG sequence/journey/' + number(400 + i),
)

// Reuse the coast's final master verbatim. Check the entire render before
// replacing any local frames, in case Blender is still writing the sequence.
const sources = frames.map((file, i) => (i === 0 ? file : 'scratch/studio-1504/' + number(i)))
for (const file of sources) {
  if (!statSync(file).size) throw new Error('Empty frame: ' + file)
}
for (let i = 1; i < frames.length; i++) {
  copyFileSync(sources[i], frames[i], constants.COPYFILE_FICLONE)
}

const edit = 'scratch/studio-edit.json'
writeFileSync(edit, JSON.stringify({ frames, stops, stem: 'studio', manifest: 'studio' }, null, 2) + '\n')
const packer = fileURLToPath(new URL('./pack-journey.mjs', import.meta.url))
execFileSync(process.execPath, [packer, edit], { stdio: 'inherit' })
