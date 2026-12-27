// Sample the light and contours of each photograph once. The same point always
// has the same destination when scrolling backwards, regardless of frame rate.
export const cloudSize = 30000

export type Exposure = {
  points?: Float32Array
  progress: number
}

export function samplePhotograph(image: HTMLImageElement, centered: boolean) {
  const canvas = document.createElement('canvas')
  const width = (canvas.width = 705)
  const height = (canvas.height = 300)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.drawImage(image, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height).data
  const luminance = new Float32Array(width * height)
  for (let i = 0; i < luminance.length; i++) {
    luminance[i] = (pixels[4 * i] * 0.24 + pixels[4 * i + 1] * 0.68 + pixels[4 * i + 2] * 0.08) / 255
  }

  // Distribute most of the light along the figure. The outer margins vanish
  // into the same soft vignette as the photograph beneath the canvas.
  const weights = new Float32Array(luminance.length)
  const center = centered ? 0.5 : 0.73
  const radius = centered ? 0.38 : 0.27
  let total = 0
  for (let y = 1; y < height - 1; y++) {
    const feather = Math.min(1, y / 40, (height - y) / 50)
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      if (Math.abs(x / width - center) < radius && x < width - 1) {
        const edge =
          Math.abs(luminance[i + 1] - luminance[i - 1]) +
          Math.abs(luminance[i + width] - luminance[i - width])
        const focus = 1 - ((x / width - center) / radius) ** 2
        total += feather * focus * (edge * 12 + luminance[i] ** 2 * 0.3 + 0.015)
      }
      weights[i] = total
    }
  }
  const points = new Float32Array(cloudSize * 4)
  let seed = 37
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let j = 0; j < points.length; j += 4) {
    const value = random() * total
    let start = width
    let end = weights.length - width - 1
    while (start < end) {
      const mid = (start + end) >>> 1
      if (weights[mid] < value) start = mid + 1
      else end = mid
    }
    points[j] = ((start % width) + random()) / width - 0.5
    points[j + 1] = 0.5 - (Math.floor(start / width) + random()) / height
    points[j + 2] = luminance[start]
    points[j + 3] = (pixels[4 * start] - pixels[4 * start + 2]) / 100
  }
  return points
}
