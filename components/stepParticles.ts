// Use the same coordinate space as the progress ring.
const size = 240
const count = 960
const tau = Math.PI * 2
const inks = ['#071e39', '#0a3553', '#0b5573', '#0b7d95', '#22a89f', '#78dccc']

// Sample the site's typeface once. Sorting into horizontal bands, then by x,
// lets nearby particles travel together between glyphs.
function glyph(mask: CanvasRenderingContext2D, digit: number) {
  mask.clearRect(0, 0, size, size)
  const text = String(digit)
  const metrics = mask.measureText(text)
  const x = (size + metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2
  const y = (size + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
  mask.fillText(text, x, y)
  const pixels = mask.getImageData(0, 0, size, size).data
  const points = []
  // A low-discrepancy sequence covers the strokes without a regular grid.
  for (let i = 1; i < 80000 && points.length < count; i++) {
    const px = ((i * 0.754877666) % 1) * size
    const py = ((i * 0.569840291) % 1) * size
    if (pixels[4 * (Math.floor(py) * size + Math.floor(px)) + 3] > 127) {
      points.push({ x: px, y: py })
    }
  }
  if (points.length < count) return null
  points.sort((a, b) => a.y - b.y)
  const ordered = []
  for (let i = 0; i < count; i += 40) {
    ordered.push(...points.slice(i, i + 40).sort((a, b) => a.x - b.x))
  }
  return ordered
}

export function createStepParticles(canvas: HTMLCanvasElement, steps: number, family: string) {
  const ctx = canvas.getContext('2d')
  const stamp = document.createElement('canvas')
  stamp.width = stamp.height = size
  const mask = stamp.getContext('2d', { willReadFrequently: true })
  if (!ctx || !mask) return null
  mask.font = '560 150px ' + family
  const shapes = Array.from({ length: steps }, (_, i) => glyph(mask, i + 1))
  if (shapes.some((shape) => !shape)) return null
  // As in the opening wave, each point has permanent seeds. Even halfway
  // through a turn, the frame depends only on the reader's position.
  let seed = 990
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const dots = Array.from({ length: count }, (_, i) => {
    const band = Math.floor(random() * 4)
    const angle = band * tau * 0.25 + (i / count) * 3 + random() * 0.45
    const dust = random() < 0.14
    return {
      i,
      angle,
      drift: dust ? 3 + random() ** 2 * 20 : 0,
      arc: (dust ? 21 : 3) + 19 * random() ** 2,
      delay: (random() - 0.5) * 0.12 + (i / count - 0.5) * 0.11,
      radius: (dust ? 0.42 : 0.78) + 0.9 * random(),
      ink: Math.floor(random() ** 2 * 4.5 + 1.5 * (1 - i / count)),
    }
  }).sort((a, b) => a.ink - b.ink)

  let last = -1
  return (position: number, resolution: number) => {
    const index = Math.min(steps - 2, Math.floor(position))
    // Give each numeral a readable plateau around the corresponding row.
    const phase = Math.min(1, Math.max(0, (position - index - 0.18) / 0.64))
    if (index + phase === last && canvas.width === resolution) return
    if (canvas.width !== resolution) canvas.width = canvas.height = resolution
    ctx.setTransform(resolution / size, 0, 0, resolution / size, 0, 0)
    last = index + phase
    const from = shapes[index]!
    const to = shapes[index + 1]!
    ctx.clearRect(0, 0, size, size)
    let ink = -1
    for (const dot of dots) {
      if (dot.ink !== ink) {
        if (ink !== -1) ctx.fill()
        ink = dot.ink
        ctx.fillStyle = inks[ink]
        ctx.beginPath()
      }
      const a = from[dot.i]
      const b = to[dot.i]
      const p = Math.min(1, Math.max(0, (phase - 0.12 - dot.delay) / 0.76))
      const t = p * p * (3 - 2 * p)
      const lift = 4 * t * (1 - t)
      const angle = dot.angle + (index + t) * 2.4
      const distance = dot.drift + dot.arc * lift
      const x = a.x + (b.x - a.x) * t + distance * Math.cos(angle)
      const y = a.y + (b.y - a.y) * t + distance * Math.sin(angle) * 0.72
      const r = dot.radius * (index === 0 ? 0.77 + 0.23 * t : 1)
      ctx.moveTo(x + r, y)
      ctx.arc(x, y, r, 0, tau)
    }
    ctx.fill()
  }
}
