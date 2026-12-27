'use client'

import { useEffect } from 'react'

// A visual transition, never a loading gate. CSS also dismisses it without JS.
export default function Signature({ logo, onFinish }: { logo: string; onFinish: (visible: false) => void }) {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const skip = () => onFinish(false)
    if (scrollY || location.hash || motion.matches) {
      skip()
      return
    }
    const controls = new AbortController()
    const opts = { signal: controls.signal, passive: true }
    for (const event of ['scroll', 'wheel', 'pointerdown', 'keydown', 'touchstart', 'focusin']) {
      window.addEventListener(event, skip, opts)
    }
    motion.addEventListener('change', skip, opts)
    // Also clean up if the CSS animation ended before hydration.
    const timeout = window.setTimeout(skip, 2600)
    return () => {
      controls.abort()
      window.clearTimeout(timeout)
    }
  }, [onFinish])

  return (
    <div
      className="signature"
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onFinish(false)
      }}
    >
      <div className="signature-surface" />
      <div className="signature-flight">
        <img src={logo} alt="" width="2336" height="313" fetchPriority="high" />
      </div>
    </div>
  )
}
