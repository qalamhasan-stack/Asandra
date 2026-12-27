import coast from '@/content/journey.json'
import studio from '@/content/studio.json'

export const stops = [
  'Dr. Asandra',
  'The visit',
  'Women',
  'Men',
  'Longevity',
  'Meet the doctor',
  'In the media',
  'Request',
  'A real conversation',
  'Comprehensive bloodwork',
  'Your results, explained',
  'Your plan',
  'Ongoing care',
  'Review 1',
  'Review 2',
  'Review 3',
  'The Journal',
  'Beverly Hills',
  'Newport Beach',
  'Virtual',
  'Consultation',
]
export const chapters = [
  [0, stops[0]],
  [1, stops[1]],
  [2, stops[2]],
  [3, stops[3]],
  [4, stops[4]],
  [5, 'Physician'],
  [6, 'Media'],
  [7, 'Your care'],
  [13, 'Reviews'],
  [16, 'Journal'],
  [17, 'Locations'],
  [20, 'Consult'],
] as const
export const chapterOf = (scene: number) => chapters.findLastIndex(([i]) => i <= scene)
const lengths = [
  0, 1, 2.2, 3.35, 4.8, 5.8, 6.7, 7.55, 8, 8.45, 8.9, 9.35, 9.8, 10.6, 11.15, 11.7, 12.5, 13.45, 14, 14.55,
  15.6,
]
export const travel = lengths[lengths.length - 1]
export const destinations = lengths.map((d) => d / travel)
const join = coast.count - 1
const frames = [...coast.stops, ...studio.stops.slice(1).map((n) => n + join)]
const count = join + studio.count
// Leave reading time on each side of a move. The physical camera passes
// the same point at a given document offset in either direction.
const moves = destinations.slice(1).map((end, i) => {
  const start = destinations[i],
    distance = end - start
  return [start + (i === 0 ? 0.04 : 0.17) * distance, end - 0.17 * distance]
})
export const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ease = (t: number) => t * t * (3 - 2 * t)
export function sample(progress: number) {
  let scene = 0
  for (const [i, [a, b]] of moves.entries()) {
    if (progress < a) break
    if (progress >= b) {
      scene = i + 1
      continue
    }
    const t = (progress - a) / (b - a)
    const start = frames[i]
    const distance = frames[i + 1] - start
    const frame = Math.round(start + distance * (0.64 * t + 0.36 * ease(t)))
    const arriving = progress >= (a + b) / 2
    const detail = chapterOf(i) === chapterOf(i + 1)
    const opacity = ease(clamp((Math.abs(2 * t - 1) - 0.1) / (detail ? 0.5 : 0.68)))
    return {
      scene: arriving ? i + 1 : i,
      frame,
      opacity,
      detail,
      rail: chapterOf(i) + (detail ? 0 : ease(t)),
      lift: (arriving ? 1 : -1) * (1 - opacity),
    }
  }
  return { scene, frame: frames[scene], opacity: 1, lift: 0, detail: false, rail: chapterOf(scene) }
}

const root = (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/journey/'
const base = (frame: number) => root + (frame >= join ? studio.stem : coast.stem)
export function poster(index: number) {
  const part = index >= coast.stops.length ? studio : coast
  const pos = part === studio ? index - coast.stops.length + 1 : index
  return root + part.stem + '-stop-' + pos + '.png'
}
// Source zero in the studio is the coast's final master. The join falls
// on both a four-frame sheet boundary and an eight-frame preview sample.
const tile = (width: number, group: number) =>
  base(group * 4) + '-' + width + '-' + (group * 4 >= join ? group - join / 4 : group) + '.webp'
const overview = (n: number) =>
  base(n * 8) + '-overview-' + Math.floor((n * 8 >= join ? n - join / 8 : n) / 16) + '.webp'
const previews = [coast, studio].flatMap((part) =>
  Array.from(
    { length: Math.ceil(part.count / 128) },
    (_, i) => root + part.stem + '-overview-' + i + '.webp',
  ),
)
function previewCell(n: number) {
  return (n * 8 >= join ? n - join / 8 : n) % 16
}
export function thumbnail(index: number) {
  const n = Math.round(frames[index] / 8)
  const cell = previewCell(n)
  return {
    backgroundImage: 'url(' + overview(n) + ')',
    backgroundPosition: ((cell % 4) * 100) / 3 + '% ' + (Math.floor(cell / 4) * 100) / 3 + '%',
  }
}

// There is only one visible frame. A completed download always repaints the
// current playhead, even if its request began before a reversal or chapter jump.
export function camera(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!
  // The film only draws. Keep the same rendering path even if a test samples its pixels.
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: false })
  const small = matchMedia('(max-width: 760px)')
  const cache = new Map<string, HTMLImageElement>()
  const pending = new Set<string>()
  const failed = new Set<string>()
  let wanted: string[] = []
  let target = -1
  let direction = 1
  let slow = 0
  let settle = 0
  let disposed = false
  let painted = -1

  function show(image: HTMLImageElement, frame: number, across: number, cell: number) {
    const width = image.naturalWidth / across
    const height = image.naturalHeight / across
    if (!ctx || (painted === frame && canvas.width === width)) return
    if (canvas.width !== width) {
      canvas.width = width
      canvas.height = height
    }
    ctx.drawImage(
      image,
      (cell % across) * width,
      Math.floor(cell / across) * height,
      width,
      height,
      0,
      0,
      width,
      height,
    )
    painted = frame
    canvas.dataset.frame = String(frame)
  }

  function paint() {
    if (target < 0) return
    // Prefer a nearby sharp frame to a more distant preview on a cold load.
    const widths = small.matches ? [752] : [1504, 752]
    for (let d = 0; d <= 4; d++) {
      for (const frame of d ? [target - direction * d, target + direction * d] : [target]) {
        if (frame < 0 || frame >= count) continue
        for (const width of widths) {
          const image = cache.get(tile(width, Math.floor(frame / 4)))
          if (image) return show(image, frame, 2, frame % 4)
        }
      }
    }
    const nearest = Math.round(target / 8)
    const preview = cache.get(overview(nearest))
    if (preview && (target !== 0 || painted > 0)) show(preview, nearest * 8, 4, previewCell(nearest))
  }

  function load() {
    if (disposed) return
    for (const key of wanted) {
      if (pending.size >= 4) break
      if (pending.has(key) || cache.has(key) || failed.has(key)) continue
      pending.add(key)
      const image = new Image()
      const started = performance.now()
      image.decoding = 'async'
      image.fetchPriority = key === wanted[0] ? 'high' : 'low'
      image.src = key
      image
        .decode()
        .then(() => {
          if (disposed) return
          if (image.naturalWidth === 3008 && performance.now() - started > 220) slow++
          if (!wanted.includes(key)) return
          cache.set(key, image)
          paint()
        })
        .catch(() => failed.add(key))
        .finally(() => {
          pending.delete(key)
          load()
        })
    }
  }

  return {
    draw(frame: number, skip: boolean) {
      clearTimeout(settle)
      if (skip) {
        target = -1
        wanted = []
        cache.clear()
        return
      }
      if (frame !== target) direction = frame > target ? 1 : -1
      target = frame
      canvas.dataset.target = String(frame)
      const group = Math.floor(frame / 4)
      const width = small.matches || slow >= 2 ? 752 : 1504
      wanted = [tile(width, group), overview(Math.round(frame / 8))]
      const offsets = small.matches ? [1, -1, 2, 3] : [1, -1, 2, 3, -2, 4]
      for (const offset of offsets) {
        const next = group + offset * direction
        if (next >= 0 && next * 4 < count) wanted.push(tile(width, next))
      }
      // Keep only the nearby previews decoded on phones.
      wanted.push(
        ...(small.matches
          ? [
              overview(Math.max(0, Math.round(frame / 8) - 12)),
              overview(Math.min((count - 1) / 8, Math.round(frame / 8) + 12)),
            ]
          : previews),
      )
      // On a slow connection travel at phone resolution, then resolve the
      // actual stopped frame at desktop resolution without advancing time.
      if (width === 752 && !small.matches) {
        const full = tile(1504, group)
        if (cache.has(full)) wanted.push(full)
        else
          settle = window.setTimeout(() => {
            wanted.unshift(full)
            load()
          }, 240)
      }
      for (const key of cache.keys()) if (!wanted.includes(key)) cache.delete(key)
      paint()
      load()
    },
    dispose() {
      disposed = true
      clearTimeout(settle)
      cache.clear()
    },
  }
}
