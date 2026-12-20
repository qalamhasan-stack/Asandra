'use client'

import { useEffect, useRef } from 'react'

type Progress = { current: number }

export default function Molecule({ progress }: { progress: Progress }) {
  const element = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = element.current!
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let engine: ReturnType<typeof import('./MoleculeGlass').createGlass> | undefined
    let loading = false
    let disposed = false
    let visible = false
    let scheduled = 0
    let lastFrame = 0
    let time = 0
    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0

    function render(now: number) {
      scheduled = 0
      if (!engine || !visible || document.hidden) return
      const dt = Math.min(0.05, (now - lastFrame) / 1000)
      const reduce = preference.matches
      // At the very start the portrait covers this layer. Let a scroll wake it.
      if (!reduce && progress.current > 0) {
        scheduled = requestAnimationFrame(render)
        if (dt < 0.015) return
      }
      lastFrame = now
      time += dt
      const ease = 1 - Math.exp(-dt * 5)
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      if (reduce) engine.draw(0, 0, 0, 0)
      else engine.draw(progress.current, time, x, y)
      if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
    }

    function wake() {
      if (!scheduled && visible && !document.hidden) scheduled = requestAnimationFrame(render)
    }

    function scroll() {
      if (!preference.matches) wake()
    }

    function resize() {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!engine || !w || !h) return
      const limit = w < 600 ? 960 : 1280
      const scale = Math.min(devicePixelRatio, 2, limit / Math.max(w, h))
      engine.resize(w, h, scale)
      wake()
    }

    function mouse(event: PointerEvent) {
      if (!visible || preference.matches || event.pointerType !== 'mouse') return
      targetX = (event.clientX / window.innerWidth) * 2 - 1
      targetY = (event.clientY / window.innerHeight) * 2 - 1
    }

    // Load Three.js on approach so it never competes with the opening portrait.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!visible) return
        if (!loading) {
          loading = true
          import('./MoleculeGlass')
            .then(({ createGlass }) => {
              if (disposed) return
              const gl = canvas.getContext('webgl2', { alpha: true, antialias: false })
              engine = createGlass(canvas, gl)
              resize()
            })
            .catch(() => {
              // Keep the lightweight illustration if the renderer is unavailable.
              loading = false
            })
        }
        wake()
      },
      { rootMargin: '120px' },
    )

    const sizing = new ResizeObserver(resize)
    visibility.observe(canvas)
    sizing.observe(canvas)
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('pointermove', mouse, { passive: true })
    window.addEventListener('scroll', scroll, { passive: true })
    preference.addEventListener('change', wake)
    canvas.addEventListener('webglcontextrestored', resize)
    return () => {
      disposed = true
      cancelAnimationFrame(scheduled)
      sizing.disconnect()
      visibility.disconnect()
      preference.removeEventListener('change', wake)
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('pointermove', mouse)
      window.removeEventListener('scroll', scroll)
      canvas.removeEventListener('webglcontextrestored', resize)
      engine?.dispose()
    }
  }, [progress])

  return (
    <canvas
      ref={element}
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
    />
  )
}
