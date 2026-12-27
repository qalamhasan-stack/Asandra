import journey from '@/content/journey.json'

export const stops = ['Dr. Asandra', 'The visit', 'Women', 'Men', 'Longevity']
export const destinations = [0, 0.21, 0.47, 0.705, 1]
// The gaps are reading holds. Every input uses this same absolute timeline.
const moves = [
  [0.012, 0.175],
  [0.245, 0.435],
  [0.505, 0.67],
  [0.74, 0.966],
]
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
    const start = journey.stops[i]
    const distance = journey.stops[i + 1] - start
    const frame = Math.round(start + distance * (0.64 * t + 0.36 * ease(t)))
    const arriving = progress >= (a + b) / 2
    const opacity = ease(clamp((Math.abs(2 * t - 1) - 0.16) / 0.67))
    return { scene: arriving ? i + 1 : i, frame, opacity, lift: (arriving ? 1 : -1) * (1 - opacity) }
  }
  return { scene, frame: journey.stops[scene], opacity: 1, lift: 0 }
}

const base = (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/journey/' + journey.stem
export const poster = (index: number) => base + '-stop-' + index + '.png'
const tile = (width: number, group: number) => base + '-' + width + '-' + group + '.webp'
// Each preview sheet has 4 × 4 cells, one sample per eight full frames.
const overview = (sample: number) => base + '-overview-' + Math.floor(sample / 16) + '.webp'
const previews = Array.from({ length: Math.ceil(journey.count / 128) }, (_, i) => overview(i * 16))
export function thumbnail(index: number) {
  const cell = Math.round(journey.stops[index] / 8)
  return {
    backgroundImage: 'url(' + overview(cell) + ')',
    backgroundPosition: ((cell % 4) * 100) / 3 + '% ' + ((Math.floor(cell / 4) % 4) * 100) / 3 + '%',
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
        if (frame < 0 || frame >= journey.count) continue
        for (const width of widths) {
          const image = cache.get(tile(width, Math.floor(frame / 4)))
          if (image) return show(image, frame, 2, frame % 4)
        }
      }
    }
    const nearest = Math.round(target / 8)
    const preview = cache.get(overview(nearest))
    if (preview && (target !== 0 || painted > 0)) show(preview, nearest * 8, 4, nearest % 16)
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
        if (next >= 0 && next * 4 < journey.count) wanted.push(tile(width, next))
      }
      wanted.push(...previews)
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
