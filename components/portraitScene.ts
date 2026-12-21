import { centeredMatte, wideMatte } from './portraitMatte'

// One silhouette per photograph, in source pixels. Rasterize ONLY on a change of
// art direction. Both renderers sample the same alpha including the coat edges.
function matteImage(mobile: boolean) {
  const { width, height, path } = mobile ? centeredMatte : wideMatte
  const matte = document.createElement('canvas')
  matte.width = width
  const cropHeight = Math.round(width / 2.35)
  // Extend the jacket past the last visible scanline. The transparent end row
  // also makes WebGL's clamped edge samples safe below the photograph.
  matte.height = cropHeight + 48
  const ctx = matte.getContext('2d')!
  const shape = new Path2D(path)
  ctx.translate(0, mobile ? 0 : -Math.round((height - cropHeight) / 2))
  ctx.lineJoin = 'round'
  ctx.lineWidth = 10
  ctx.stroke(shape)
  ctx.fill(shape)
  ctx.resetTransform()
  ctx.drawImage(matte, 0, cropHeight - 1, width, 1, 0, cropHeight, width, 48)
  ctx.globalCompositeOperation = 'destination-out'
  const fade = ctx.createLinearGradient(0, cropHeight, 0, matte.height - 1)
  fade.addColorStop(0, 'transparent')
  fade.addColorStop(1, 'black')
  ctx.fillStyle = fade
  ctx.fillRect(0, cropHeight, width, 48)
  return matte
}

export type Matte = {
  image: HTMLCanvasElement
  x: number
  y: number
  width: number
  height: number
  opacity: number
}

// Follow the actual lit edge from ear to crown. The offset is in source pixels,
// so the glint tracks the same hair even on ultrawide and portrait displays.
const wideEdge = [
  [1172, 277],
  [1167, 252],
  [1163, 225],
  [1159, 201],
  [1163, 178],
  [1173, 157],
  [1191, 135],
  [1212, 119],
  [1235, 104],
  [1252, 84],
]
const narrowEdge = [
  [721, 285],
  [716, 261],
  [711, 235],
  [706, 208],
  [711, 180],
  [720, 155],
  [739, 131],
  [758, 114],
  [786, 103],
  [800, 81],
]

export function portraitScene(art: HTMLElement) {
  const frame = art.querySelector<HTMLElement>('.portrait-frame')!
  const plate = art.querySelector<HTMLElement>('.portrait-plate')!
  const light = art.querySelector<HTMLElement>('.portrait-light')!
  const video = art.querySelector<HTMLVideoElement>('.portrait-motion')!
  const photo = art.querySelector<HTMLImageElement>('.portrait')!
  const narrow = matchMedia('(width <= 760px)')
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string }
    }
  ).connection
  let mobile = narrow.matches
  const mask: Matte = { image: matteImage(mobile), x: 0, y: 0, width: 0, height: 0, opacity: 0 }
  let left = 0,
    top = 0,
    width = 0,
    height = 0,
    originX = 0,
    originY = 0
  let active = false,
    ready = false,
    lastLight = -1

  function playback() {
    const src = mobile ? video.dataset.mobile : video.dataset.wide
    if (video.getAttribute('src') && src !== video.getAttribute('src')) {
      video.pause()
      video.removeAttribute('src')
      video.removeAttribute('data-playing')
      video.load()
    }
    if (
      !ready ||
      !active ||
      !src ||
      connection?.saveData ||
      /^(slow-)?2g$/.test(connection?.effectiveType ?? '')
    ) {
      video.pause()
      return
    }
    video.muted = true
    if (!video.getAttribute('src')) video.src = src
    video.play().catch(() => video.removeAttribute('data-playing'))
  }
  function show() {
    if (active) video.dataset.playing = 'true'
  }
  function loaded() {
    ready = true
    playback()
  }
  // The still is the first paint and the fallback on autoplay rejection.
  if (photo.complete && photo.naturalWidth) ready = true
  photo.addEventListener('load', loaded)
  video.addEventListener('playing', show)

  return {
    plate,
    measure() {
      left = frame.offsetLeft + plate.offsetLeft
      top = frame.offsetTop + plate.offsetTop
      width = plate.offsetWidth
      height = plate.offsetHeight + (48 * width) / (narrow.matches ? centeredMatte.width : wideMatte.width)
      ;[originX, originY] = getComputedStyle(art).transformOrigin.split(' ').map(parseFloat)
      lastLight = -1
      if (mobile !== narrow.matches) {
        mobile = narrow.matches
        mask.image = matteImage(mobile)
        playback()
      }
      return mask.image
    },
    play(enabled: boolean) {
      if (active === enabled) return
      active = enabled
      if (!enabled) video.removeAttribute('data-playing')
      playback()
    },
    illuminate(x: number, y: number) {
      const edge = mobile ? narrowEdge : wideEdge
      const pos = (edge.length - 1) * (0.5 + 0.308 * x - 0.189 * y)
      if (Math.abs(pos - lastLight) < 0.001) return
      lastLight = pos
      const i = Math.floor(pos)
      const f = pos - i
      const scale = width / mask.image.width
      const px = scale * (edge[i][0] + f * (edge[i + 1][0] - edge[i][0]))
      const py = scale * (edge[i][1] + f * (edge[i + 1][1] - edge[i][1]) - (mobile ? 0 : 1))
      light.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%)`
      light.style.opacity = String(0.8 + 0.15 * x - 0.045 * y)
    },
    matte(depart: number) {
      const zoom = 1 + depart * 0.115
      mask.x = originX + (left - originX) * zoom
      mask.y = originY + (top - originY) * zoom
      mask.width = width * zoom
      mask.height = height * zoom
      // Hold the silhouette until the portrait is almost gone.
      const reveal = Math.max(0, (depart - 0.8) / 0.2)
      mask.opacity = 1 - reveal * reveal * (3 - 2 * reveal)
      return mask
    },
    dispose() {
      photo.removeEventListener('load', loaded)
      video.removeEventListener('playing', show)
      video.pause()
    },
  }
}
