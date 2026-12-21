'use client'

import { useEffect } from 'react'

// Delegate presses once so controls added after navigation behave identically.
export default function ButtonMotion() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    function press(event: PointerEvent | KeyboardEvent) {
      if (reduced.matches || !(event.target instanceof Element)) return
      const pointer = event instanceof PointerEvent
      if (
        pointer ? event.button !== 0 || !event.isPrimary : event.repeat || !['Enter', ' '].includes(event.key)
      )
        return
      const control = event.target.closest<HTMLElement>(
        'button, [role="button"], .button, .pill, .text-link, a.circle, .recording-cover, [data-button]',
      )
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return
      const surface = control.querySelector<HTMLElement>('.play-mark') ?? control
      const rect = surface.getBoundingClientRect()
      const diameter = Math.max(rect.width, rect.height) * 2.2
      const inside = pointer && surface === control
      const x = inside ? event.clientX - rect.left : rect.width / 2
      const y = inside ? event.clientY - rect.top : rect.height / 2
      const ripple = document.createElement('i')
      ripple.className = 'button-ripple'
      ripple.setAttribute('aria-hidden', 'true')
      ripple.style.width = ripple.style.height = diameter + 'px'
      ripple.style.left = x - diameter / 2 + 'px'
      ripple.style.top = y - diameter / 2 + 'px'
      surface.append(ripple)
      const wave = ripple.animate(
        { transform: ['scale(0)', 'scale(1)'], opacity: [1, 0] },
        { duration: 700, easing: 'ease-out', fill: 'forwards' },
      )
      wave.onfinish = wave.oncancel = () => ripple.remove()
    }
    document.addEventListener('pointerdown', press, { passive: true })
    document.addEventListener('keydown', press)
    return () => {
      document.removeEventListener('pointerdown', press)
      document.removeEventListener('keydown', press)
    }
  }, [])
  return null
}
