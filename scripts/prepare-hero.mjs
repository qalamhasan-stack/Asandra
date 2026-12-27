// Offline edit only. Rebuild from the original takes, never the web encodes.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import assert from 'node:assert/strict'

const dir = 'media/hero'
mkdirSync(dir, { recursive: true })
const work = mkdtempSync(dir + '/.render-')
const clinic = 'media/video/film.mp4'
// [frame, horizontal center, horizontal center for tall screens]. Track faces
// on both crossing camera moves, and cut at the matching source frames.
const coast = [
  [
    'women',
    48,
    72,
    [
      [0, 0.574, 0.775],
      [71, 0.574, 0.775],
    ],
  ],
  [
    'cliff-path',
    1,
    120,
    [
      [0, 0.574, 0.775],
      [24, 0.588, 0.835],
      [53, 0.44, 0.42],
      [69, 0.4, 0.16],
      [78, 0.38, 0.28],
      [96, 0.435, 0.58],
      [115, 0.585, 0.764],
      [119, 0.585, 0.78],
    ],
  ],
  [
    'men',
    0,
    75,
    [
      [0, 0.54, 0.78],
      [22, 0.588, 0.8],
      [49, 0.57, 0.755],
      [74, 0.55, 0.712],
    ],
  ],
  [
    'path-shore',
    1,
    120,
    [
      [0, 0.55, 0.712],
      [17, 0.52, 0.57],
      [36, 0.48, 0.656],
      [64, 0.455, 0.643],
      [119, 0.455, 0.624],
    ],
  ],
  [
    'longevity',
    0,
    57,
    [
      [0, 0.455, 0.624],
      [56, 0.43, 0.608],
    ],
  ],
]
function track(keys, portrait) {
  const column = portrait ? 2 : 1
  let expr = String(keys.at(-1)[column])
  for (let i = keys.length - 2; i >= 0; i--) {
    const start = keys[i][0],
      end = keys[i + 1][0]
    const a = keys[i][column],
      b = keys[i + 1][column]
    const blend = a === b ? a : a + '+(' + (b - a) + ')*(1-cos(PI*(n-' + start + ')/' + (end - start) + '))/2'
    expr = 'if(lt(n,' + end + '),' + blend + ',' + expr + ')'
  }
  return expr
}
const ff = (args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', ...args], {
    stdio: 'inherit',
  })

async function render(portrait) {
  const name = portrait ? 'portrait' : 'landscape'
  const w = portrait ? 1080 : 1920,
    h = portrait ? 1920 : 1080
  const out = join(work, name + '.mp4')
  const inputs = [
    '-ss',
    '16.95',
    '-i',
    clinic,
    ...coast.flatMap(([take]) => ['-i', 'media/motion/' + take + '.mp4']),
  ]
  const graph = []
  // Play each camera frame once at 24 fps, including the 29.97 fps practice
  // footage. Split it inside a continuous gesture so the loop has no jump.
  const conform = 'setsar=1,settb=1/24,setpts=N,fps=24,format=yuv420p'
  const scale =
    'scale=' + w + ':' + h + ':flags=lanczos:out_color_matrix=bt709,unsharp=5:5:.35:3:3:0,' + conform
  const clinicCrop = portrait ? 'crop=406:720:652:0' : 'crop=1216:684:0:0'
  graph.push(
    '[0:v]trim=end_frame=192,hqdn3d=1.25:1.1:2.2:1.6,eq=contrast=1.065:saturation=.93,colorbalance=rs=-.018:gs=.008:bs=.012:gm=.027:bm=-.045:gh=.008:bh=-.02,format=yuv420p,split[front][wall]',
  )
  // Keep the illuminated reception sign out of focus behind the overlay copy.
  graph.push('[wall]gblur=sigma=24:steps=2[soft]')
  graph.push(
    "[front][soft]blend=all_expr='A+(B-A)*clip((.601-X/W)*37,0,1)*clip((.66-Y/H)*4,0,1)'," +
      clinicCrop +
      ',' +
      scale +
      ',split[lead][tail]',
  )
  graph.push('[lead]trim=start_frame=26,setpts=N[opening]', '[tail]trim=end_frame=26,setpts=N[closing]')
  coast.forEach(([, first, length, keys], i) => {
    const crop = portrait ? '526:936' : '1664:936'
    graph.push(
      '[' +
        (i + 1) +
        ':v]trim=start_frame=' +
        first +
        ':end_frame=' +
        (first + length) +
        ',crop=' +
        crop +
        ":'iw*(" +
        track(keys, portrait) +
        ")-ow/2':0,eq=contrast=1.025:saturation=.94," +
        scale +
        '[coast' +
        i +
        ']',
    )
  })
  graph.push(
    coast.map((_, i) => '[coast' + i + ']').join('') + 'concat=n=5:v=1:a=0,settb=1/24,setpts=N[walk]',
  )
  graph.push('[opening][walk]xfade=transition=fade:duration=0.666667:offset=6.25[first]')
  graph.push('[first][closing]xfade=transition=fade:duration=0.833333:offset=23.916667,format=yuv420p[cut]')
  ff([
    ...inputs,
    '-filter_complex_threads',
    '4',
    '-filter_complex',
    graph.join(';'),
    '-map',
    '[cut]',
    '-an',
    '-map_metadata',
    '-1',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    portrait ? '20' : '19',
    '-maxrate',
    portrait ? '3900k' : '5200k',
    '-bufsize',
    portrait ? '6400k' : '8M',
    '-g',
    '48',
    '-pix_fmt',
    'yuv420p',
    '-colorspace',
    'bt709',
    '-color_trc',
    'bt709',
    '-color_primaries',
    'bt709',
    '-movflags',
    '+faststart',
    out,
  ])
  const report = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', out]))
  const [v] = report.streams
  assert.equal(report.streams.length, 1)
  assert.deepEqual([v.width, v.height, v.r_frame_rate, Number(v.nb_frames)], [w, h, '24/1', 600])
  const frame = join(work, name + '.png')
  ff(['-i', out, '-frames:v', '1', frame])
  await sharp(frame)
    .webp({ quality: 94 })
    .toFile(join(work, name + '.webp'))
  console.log(name, w, h, v.duration, statSync(out).size, 'bytes')
}
try {
  await render(false)
  await render(true)
  for (const name of ['landscape', 'portrait'])
    for (const ext of ['.mp4', '.webp']) renameSync(join(work, name + ext), join(dir, name + ext))
} finally {
  rmSync(work, { recursive: true, force: true })
}
