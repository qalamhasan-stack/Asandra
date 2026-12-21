'use client'

import { useEffect, useRef } from 'react'
import { createField } from './ParticleField'

export default function Particles({ progress }: { progress: { current: number } }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let field: ReturnType<typeof createField> = null
    let frame = 0,
      last = 0,
      lastProgress = -1,
      time = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0
    let visible = false,
      sleeping = false
    function request() {
      if (!frame && visible && !document.hidden && !sleeping) frame = requestAnimationFrame(draw)
    }
    function draw(now: number) {
      frame = 0
      if (!visible || document.hidden || sleeping) return
      if (!field) {
        field = createField(canvas)
        if (!field) return
        resize()
      }
      const seconds = (now - last) * 0.001
      if (!reduced.matches) {
        request()
        // Stable at rest with a full refresh rate while scrubbing.
        if (seconds < (progress.current === lastProgress ? 0.032 : 0.014)) return
      }
      const dt = Math.min(0.05, seconds)
      last = now
      time += dt
      x += (tx - x) * (1 - Math.exp(-5 * dt))
      y += (ty - y) * (1 - Math.exp(-5 * dt))
      lastProgress = progress.current
      if (reduced.matches) field.draw(0, 0, 0, 0)
      else field.draw(progress.current, time, x, y)
      if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
    }
    function resize() {
      const width = canvas.clientWidth,
        height = canvas.clientHeight
      if (!field || !width || !height) return
      const scale = Math.min(2, devicePixelRatio, Math.sqrt(2900000 / (width * height)))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      field.resize(width, height, scale)
      request()
    }
    function pointer(e: PointerEvent) {
      if (!visible || e.pointerType !== 'mouse' || reduced.matches) return
      tx = (2 * e.clientX) / innerWidth - 1
      ty = (2 * e.clientY) / innerHeight - 1
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      request()
    })
    const size = new ResizeObserver(resize)
    function lost(event: Event) {
      event.preventDefault()
      sleeping = true
      field = null
      delete canvas.dataset.ready
    }
    function restored() {
      sleeping = false
      request()
    }
    observer.observe(canvas)
    size.observe(canvas)
    window.addEventListener('pointermove', pointer, { passive: true })
    document.addEventListener('visibilitychange', request)
    reduced.addEventListener('change', request)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      size.disconnect()
      window.removeEventListener('pointermove', pointer)
      document.removeEventListener('visibilitychange', request)
      reduced.removeEventListener('change', request)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
      field?.dispose()
    }
  }, [progress])
  return (
    <canvas
      className="particle-field"
      ref={ref}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  )
}
