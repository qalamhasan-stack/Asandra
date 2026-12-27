'use client'

import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { createField } from './ParticleField'
import { portraitScene } from './portraitScene'
import type { Exposure } from './treatmentScene'

export type Camera = {
  progress: number
  depart: number
  exposure?: Exposure
  numbers?: boolean
  refresh?: () => void
  advance?: (now: number, motion: boolean) => boolean
}

// Use the same damping for the opening shapes and step numbers.
export function followProgress(current: number, target: number, elapsed: number) {
  const delta = target - current
  if (current < 0 || Math.abs(delta) >= 1.25 || Math.abs(delta) <= 0.0004) return target
  return current + delta * (1 - Math.exp(-Math.min(50, elapsed) / 74))
}

// The opening pause button controls all particle fields.
const MotionContext = createContext<[boolean, (paused: boolean) => void] | null>(null)

export function BackgroundMotion({ children }: { children: ReactNode }) {
  const state = useState(false)
  return <MotionContext.Provider value={state}>{children}</MotionContext.Provider>
}

export function useBackgroundMotion() {
  return useContext(MotionContext)!
}

// Without a scroll camera, play just the opening wave behind the reviews.
export default function Particles({ camera }: { camera?: Camera }) {
  const [paused] = useBackgroundMotion()
  const ref = useRef<HTMLCanvasElement>(null)
  const stopped = useRef(paused)
  const refresh = useRef<() => void>(null)
  useEffect(() => {
    stopped.current = paused
    refresh.current?.()
  }, [paused])

  useEffect(() => {
    const canvas = ref.current!
    const portrait =
      camera && !camera.numbers
        ? portraitScene(canvas.closest('.stage')!.querySelector<HTMLElement>('.intro-art')!)
        : null
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let field: ReturnType<typeof createField> = null
    let frame = 0,
      last = 0,
      lastProgress = -1,
      lastExposure = -1,
      time = 0
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0
    let width = 1,
      height = 1
    let visible = false,
      sleeping = false,
      resizing = true
    function request() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    function draw(now: number) {
      frame = 0
      if (!visible || document.hidden) return
      if (resizing) {
        // Batch geometry reads. No DOM measurement during pointer or camera motion.
        width = canvas.clientWidth
        height = canvas.clientHeight
        if (!width || !height) return
        const mask = portrait?.measure()
        const scale = Math.min(2, devicePixelRatio, Math.sqrt(2900000 / (width * height)))
        if (!sleeping) {
          field ??= createField(canvas, camera?.numbers ? 'numbers' : camera ? 'opening' : 'wave')
          canvas.width = Math.round(width * scale)
          canvas.height = Math.round(height * scale)
          field?.resize(width, height, scale, mask)
        }
        resizing = false
        lastProgress = -1
      }
      const motion = !reduced.matches && !stopped.current
      if (camera?.advance?.(now, motion)) request()
      const progress = reduced.matches ? 0 : (camera?.progress ?? 0)
      const depart = reduced.matches ? 0 : (camera?.depart ?? 0)
      const exposure = camera?.exposure?.progress ?? 0
      // The still fully covers the canvas here. Keep sampling native scroll
      // without submitting an invisible cloud to the GPU on every frame.
      if (exposure >= 0.99) {
        lastExposure = exposure
        return
      }
      if (!motion && progress === lastProgress && exposure === lastExposure) return
      const movingLight = depart < 1 && Math.abs(x - tx) + Math.abs(y - ty) > 0.0003
      const seconds = (now - last) * 0.001
      if (motion) {
        if (field || movingLight) request()
        // Idle particles at 30fps. Pointer and camera changes get a full frame rate.
        if (
          seconds < (progress === lastProgress && exposure === lastExposure && !movingLight ? 0.032 : 0.014)
        )
          return
        const dt = Math.min(0.05, seconds)
        time += dt
        const ease = 1 - Math.exp(-6 * dt)
        x += (tx - x) * ease
        y += (ty - y) * ease
        if (depart < 1) portrait?.illuminate(x, y)
      }
      lastProgress = progress
      lastExposure = exposure
      last = now
      if (!field) return
      const mask = portrait?.matte(depart)
      if (reduced.matches) field.draw(0, 0, 0, 0, mask)
      else field.draw(progress, time, x, y, mask, camera?.exposure)
      if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
    }
    function resize() {
      resizing = true
      request()
    }
    function pointer(e: PointerEvent) {
      if (!visible || stopped.current || reduced.matches || e.pointerType === 'touch') return
      tx = Math.min(1, Math.max(-1, (2 * e.clientX) / window.innerWidth - 1))
      ty = Math.min(1, Math.max(-1, (2 * e.clientY) / window.innerHeight - 1))
      request()
    }
    function reset() {
      tx = ty = 0
      request()
    }
    function visibility() {
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame)
        frame = 0
      } else request()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      visibility()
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
      resize()
    }
    refresh.current = request
    if (camera) camera.refresh = request
    observer.observe(canvas)
    size.observe(canvas)
    if (portrait) size.observe(portrait.plate)
    window.addEventListener('pointermove', pointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', visibility)
    reduced.addEventListener('change', resize)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      refresh.current = null
      if (camera) delete camera.refresh
      cancelAnimationFrame(frame)
      observer.disconnect()
      size.disconnect()
      window.removeEventListener('pointermove', pointer)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', visibility)
      reduced.removeEventListener('change', resize)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
      field?.dispose()
    }
  }, [camera])
  return (
    <canvas
      className="particle-field"
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: camera?.numbers ? '-13% 0' : 0,
        width: '100%',
        height: camera?.numbers ? '126%' : '100%',
        pointerEvents: 'none',
      }}
    />
  )
}
