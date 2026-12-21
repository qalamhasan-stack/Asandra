// Centerlines of the six numerals, in thousandths of the opening scene's span.
// Each sample stores a point and its normal. The shader wraps a moving shell
// of particles around the line, including the rounded ends of each stroke.
const digits = [
  'M-144 -264 L25 -378 Q66 -406 66 -355 V390',
  'M-231 -179 C-213 -468 225 -460 225 -191 C225 -70 133 5 44 89 L-207 337 Q-262 390 -184 390 H244',
  'M-221 -196 C-196 -456 211 -453 211 -195 Q211 -30 -38 -26 C-80 -26 -80 -5 -38 -5 Q240 -5 240 184 C240 461 -217 456 -243 205',
  'M125 390 V-342 Q125 -435 70 -359 L-232 84 Q-280 151 -204 151 H268',
  'M207 -390 H-131 Q-171 -390 -175 -350 L-204 -66 Q-209 -19 -165 -49 C-33 -139 233 -74 233 142 C233 442 -131 464 -239 235',
  'M201 -246 C119 -477 -234 -464 -234 -7 V128 C-234 477 238 477 238 128 C238 -195 -234 -195 -234 128',
]

const stride = 4 + 4 * digits.length
export function numberCloud(count: number) {
  // Cache the curve samples before rendering any frames.
  const curves = digits.map((d) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    const length = path.getTotalLength()
    const points = Array.from({ length: 512 }, (_, i) => path.getPointAtLength((i / 511) * length))
    let distance = 0
    let angle = 0
    const samples = points.map((p, i) => {
      const a = points[Math.max(0, i - 1)]
      const b = points[Math.min(511, i + 1)]
      const tangent = Math.atan2(b.y - a.y, b.x - a.x)
      const bend = Math.atan2(Math.sin(tangent - angle), Math.cos(tangent - angle))
      // A tight bend has more surface on its outside than on its centerline.
      if (i) distance += Math.max(length / 511, 45 * Math.abs(bend))
      angle += bend
      return { x: p.x, y: -p.y, angle, distance }
    })
    let end = 1
    return Array.from({ length: 2048 }, (_, i) => {
      const at = (i / 2047) * distance
      while (samples[end].distance < at) end++
      const a = samples[end - 1],
        b = samples[end]
      const f = (at - a.distance) / (b.distance - a.distance)
      const normal = a.angle + (b.angle - a.angle) * f
      return [
        (a.x + (b.x - a.x) * f) / 1000,
        (a.y + (b.y - a.y) * f) / 1000,
        Math.sin(normal),
        Math.cos(normal),
      ]
    })
  })
  let seed = 990
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const buffer = new Float32Array(count * stride)
  for (let i = 0; i < buffer.length; i += stride) {
    const x = random()
    buffer.set([x, random(), random(), random()], i)
    const sample = Math.round(Math.min(1, Math.max(0, (x - 0.04) / 0.92)) * 2047)
    for (let j = 0; j < curves.length; j++) buffer.set(curves[j][sample], i + 4 + j * 4)
  }
  return buffer
}

// Lightweight orthographic version for browsers with GPU acceleration disabled.
export function softwareNumbers(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const points = numberCloud(5600)
  let width = 0,
    height = 0
  return {
    resize(w: number, h: number, scale: number) {
      width = w
      height = h
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
    },
    draw(progress: number, seconds: number, x: number, y: number) {
      ctx.clearRect(0, 0, width, height)
      const span = Math.min(width * (width < 300 ? 1.29 : 0.98), height * 0.82)
      const spread = Math.min(1, (0.85 * width) / span)
      const index = Math.min(digits.length - 2, Math.floor(progress))
      const time = seconds * 0.34
      const yaw = 0.18 * Math.cos(time * 0.63) + x * 0.16
      const pitch = 0.125 * Math.sin(time * 0.85) - y * 0.135
      const size = Math.max(1, span / 280)
      for (let i = 0; i < points.length; i += stride) {
        const u = points[i],
          v = points[i + 1],
          z = points[i + 2],
          w = points[i + 3]
        const p = Math.min(
          1,
          Math.max(0, (progress - index - 0.25 - (z - 0.5) * 0.095 - (u - 0.5) * 0.112) * 2),
        )
        const t = p * p * (3 - 2 * p)
        const arc = Math.sin(Math.PI * t) ** 2 * 0.95
        const theta = v * 6.283 + time + u * 3
        const cap = Math.max(0, (u - 0.96) / 0.04) - Math.max(0, (0.04 - u) / 0.04)
        const r = (0.069 + (w - 0.5) * 0.012) * Math.sqrt(Math.max(0, 1 - cap * cap))
        const cos = Math.cos(theta) * r,
          sin = Math.sin(theta) * r
        const a = i + 4 + index * 4
        const mix = (j: number) => points[a + j] + (points[a + j + 4] - points[a + j]) * t
        const orbit = Math.floor(z * 4) * 1.5708 + progress * 4.35 + u * 3.9 + v * 0.21
        const swirl = (0.18 + 0.33 * u + 0.06 * w) * arc
        const dx =
          (mix(0) + mix(2) * cos + mix(3) * cap * 0.069 + yaw * sin) * (1 - arc) +
          spread * swirl * Math.cos(orbit)
        const dy =
          (mix(1) + mix(3) * cos - mix(2) * cap * 0.069 + pitch * sin) * (1 - arc) + swirl * Math.sin(orbit)
        ctx.fillStyle = v > 0.74 ? '#058f94' : w > 0.42 ? '#155679' : '#0a2540'
        ctx.globalAlpha = 0.42 + 0.5 * w
        ctx.fillRect(width / 2 + span * dx, height / 2 - span * dy, size, size)
      }
    },
    dispose() {},
  }
}
