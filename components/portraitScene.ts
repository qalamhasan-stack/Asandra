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
  const narrow = matchMedia('(width <= 760px)')
  let mobile = narrow.matches
  const mask: Matte = { image: matteImage(mobile), x: 0, y: 0, width: 0, height: 0, opacity: 0 }
  let lastLight = -1

  return {
    plate,
    measure() {
      if (mobile !== narrow.matches) {
        mobile = narrow.matches
        mask.image = matteImage(mobile)
      }
      mask.x = frame.offsetLeft + plate.offsetLeft
      mask.y = frame.offsetTop + plate.offsetTop
      mask.width = plate.offsetWidth
      mask.height = plate.offsetHeight + (48 * mask.width) / mask.image.width
      lastLight = -1
      return mask.image
    },
    illuminate(x: number, y: number) {
      const edge = mobile ? narrowEdge : wideEdge
      const pos = (edge.length - 1) * (0.5 + 0.308 * x - 0.189 * y)
      if (Math.abs(pos - lastLight) < 0.001) return
      lastLight = pos
      const i = Math.floor(pos)
      const f = pos - i
      const scale = mask.width / mask.image.width
      const px = scale * (edge[i][0] + f * (edge[i + 1][0] - edge[i][0]))
      const py = scale * (edge[i][1] + f * (edge[i + 1][1] - edge[i][1]) - (mobile ? 0 : 1))
      light.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%)`
      light.style.opacity = String(0.8 + 0.15 * x - 0.045 * y)
    },
    matte(depart: number) {
      // Hold the silhouette until the portrait is almost gone.
      const reveal = Math.max(0, (depart - 0.8) / 0.2)
      mask.opacity = 1 - reveal * reveal * (3 - 2 * reveal)
      return mask
    },
  }
}
