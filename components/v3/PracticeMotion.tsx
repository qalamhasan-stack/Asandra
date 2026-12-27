'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export default function PracticeMotion({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frame = stage.current!
    const hero = frame.querySelector<HTMLElement>('.practice-hero')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = matchMedia('(hover: hover) and (pointer: fine)')
    let raf = 0
    let lastProgress = -1

    // The film keeps its own clock. Only the framing follows the scroll position.
    function render() {
      raf = 0
      const distance = frame.offsetHeight - hero.offsetHeight
      const progress =
        distance > 0 ? Math.min(1, Math.max(0, -frame.getBoundingClientRect().top / distance)) : 0
      if (progress === lastProgress) return
      lastProgress = progress
      hero.style.setProperty('--travel', String(progress * progress * (3 - 2 * progress)))
    }

    function schedule() {
      if (!raf && !reduced.matches) raf = requestAnimationFrame(render)
    }

    function center() {
      hero.style.removeProperty('--look-x')
      hero.style.removeProperty('--look-y')
    }

    function move(event: PointerEvent) {
      if (!pointer.matches || reduced.matches || event.pointerType === 'touch') return
      hero.style.setProperty('--look-x', String(event.clientX / innerWidth - 0.5))
      hero.style.setProperty('--look-y', String(event.clientY / innerHeight - 0.5))
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(frame)
    observer.observe(hero)
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', center)
    window.addEventListener('blur', center)
    reduced.addEventListener('change', center)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', center)
      window.removeEventListener('blur', center)
      reduced.removeEventListener('change', center)
    }
  }, [])

  return (
    <div className="practice-stage" ref={stage}>
      {children}
    </div>
  )
}
