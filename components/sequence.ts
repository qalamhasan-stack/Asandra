import shots from '@/content/sequence.json'

export const stops = ['Dr. Asandra', 'The visit', 'Women', 'Men', 'Longevity']
// One timeline for the scroll position, the range input and chapter jumps.
// A short overlap lets the camera keep moving through each cut.
const cuts = [0.055, 0.21, 0.48, 0.75]
const handles = [0.055, 0.026, 0.026, 0.026]
export const destinations = [0, 0.14, 0.315, 0.585, 0.855]
export const clamp = (n: number) => Math.min(1, Math.max(0, n))
function ease(t: number) {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}
export function sample(progress: number) {
  let scene = 0
  let opacity = 1
  let lift = 0
  const frames = shots.map(({ count }, i) => {
    const start = cuts[i] - handles[i]
    const end = i < cuts.length - 1 ? cuts[i + 1] + handles[i + 1] : 1
    const blend = ease((progress - start) / (2 * handles[i]))
    if (progress >= cuts[i]) scene = i + 1
    if (blend > 0 && blend < 1) {
      opacity = Math.abs(2 * blend - 1)
      lift = (blend >= 0.5 ? 1 : -1) * (1 - opacity)
    }
    return {
      alpha: progress >= end && i < shots.length - 1 ? 0 : blend,
      frame: Math.round(clamp((progress - start) / (end - start)) * (count - 1)),
    }
  })
  return { scene, frames, opacity, lift }
}

const root = (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/sequence/'
export function poster(index: number) {
  return root + shots[index].stem + '.png'
}

// Keep a small window of decoded tiles. When the user jumps or reverses,
// request the new playhead first and discard old speculative requests.
export function camera(stage: HTMLElement) {
  const canvases = Array.from(stage.querySelectorAll('canvas'))
  const tiles = new Map<string, HTMLImageElement>()
  const pending = new Set<string>()
  const failed = new Set<string>()
  const small = matchMedia('(max-width: 760px)')
  let previous = -1
  let direction = 1
  let disposed = false
  let paused = false
  let desired: string[] = []
  type Target = { index: number; frame: number; width: number }
  let targets: Target[] = []
  let slow = 0
  let settle = 0
  function url(index: number, width: number, tile: number) {
    return root + shots[index].stem + '-' + width + '-' + tile + '.webp'
  }
  // While moving on a slower connection, use the lighter frames. Resolve to
  // the exact desktop frame when the reader stops, even after a large jump.
  function refine() {
    if (disposed || paused || small.matches || slow < 2) return
    for (const target of targets) {
      const width = shots[target.index].width
      desired.unshift(url(target.index, width, Math.floor(target.frame / 4)))
      target.width = width
    }
    paint()
    fetchNear()
  }

  function paint() {
    for (const target of targets) {
      const { index, width: resolution } = target
      let frame = target.frame
      const tile = Math.floor(frame / 4)
      let image = tiles.get(url(index, resolution, tile))
      if (!image) {
        // Show the nearest frame already decoded while the exact tile arrives.
        for (const offset of [-1, 1, -2, 2]) {
          const near = tile + offset * direction
          image = tiles.get(url(index, resolution, near))
          if (!image) continue
          frame = near * 4 + (near < tile ? 3 : 0)
          break
        }
      }
      if (!image) continue
      const canvas = canvases[index]
      const width = image.naturalWidth / 2
      const height = image.naturalHeight / 2
      const cell = frame % 4
      if (canvas.width === width && canvas.dataset.frame === String(frame)) continue
      if (canvas.width !== width) {
        canvas.width = width
        canvas.height = height
      }
      const ctx = canvas.getContext('2d', { alpha: false })
      if (!ctx) continue
      ctx.drawImage(image, (cell % 2) * width, (cell >> 1) * height, width, height, 0, 0, width, height)
      canvas.dataset.frame = String(frame)
    }
  }
  function fetchNear() {
    if (disposed || paused) return
    for (const key of desired) {
      if (pending.size >= 4) break
      if (tiles.has(key) || pending.has(key) || failed.has(key)) continue
      pending.add(key)
      const img = new Image()
      const started = performance.now()
      img.decoding = 'async'
      img.src = key
      img
        .decode()
        .then(() => {
          if (disposed) return
          if (img.naturalWidth > 1504 && performance.now() - started > 220) slow++
          if (!desired.includes(key)) return
          tiles.set(key, img)
          paint()
        })
        .catch(() => failed.add(key))
        .finally(() => {
          pending.delete(key)
          fetchNear()
        })
    }
  }
  return {
    draw(progress: number, frames: ReturnType<typeof sample>['frames'], skip: boolean) {
      if (progress !== previous) direction = progress > previous ? 1 : -1
      previous = progress
      paused = skip
      targets = []
      desired = []
      frames.forEach(({ alpha, frame }, index) => {
        const canvas = canvases[index]
        const layer = canvas.parentElement!
        // A soft moving edge keeps faces distinct when a visitor stops mid-cut.
        layer.style.opacity = alpha ? '1' : '0'
        const cut = alpha > 0 && alpha < 1
        layer.toggleAttribute('data-cut', cut)
        if (cut) layer.style.setProperty('--cut', 100 - 114 * alpha + '%')
        if (!alpha && !(progress === 0 && index === 0)) {
          if (canvas.dataset.frame) {
            delete canvas.dataset.frame
            canvas.width = 0
          }
          return
        }
        if (paused) return
        const compact = small.matches || slow >= 2
        const width = compact ? 752 : shots[index].width
        const tile = Math.floor(frame / 4)
        targets.push({ index, frame, width })
        desired.unshift(url(index, width, tile))
        const lookahead = compact ? [1, 2, -1, 3, 4, 5, -2, 6] : [1, 2, -1, 3, -2]
        const count = shots[index].count / 4
        for (const k of lookahead) {
          const next = tile + k * direction
          if (next >= 0 && next < count) desired.push(url(index, width, next))
        }
        // Prime the adjacent take before its leading edge enters the frame.
        const adjacent = index + direction
        const shot = shots[adjacent]
        if (shot && (direction === 1 ? tile >= count - 5 : tile < 5)) {
          for (let j = 0; j < (compact ? 4 : 2); j++) {
            const n = direction === 1 ? j : shot.count / 4 - 1 - j
            desired.push(url(adjacent, compact ? 752 : shot.width, n))
          }
        }
      })
      clearTimeout(settle)
      if (!skip && !small.matches && slow >= 2) settle = window.setTimeout(refine, 260)
      for (const key of tiles.keys()) if (!desired.includes(key)) tiles.delete(key)
      paint()
      fetchNear()
    },
    dispose() {
      clearTimeout(settle)
      disposed = true
      tiles.clear()
    },
  }
}
