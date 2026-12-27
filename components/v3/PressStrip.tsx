'use client'

import Link from 'next/link'
import { Pause, Play } from 'lucide-react'
import { useState } from 'react'

type Logo = { src: string; href: string; name: string; width: number; height: number }

export default function PressStrip({ logos }: { logos: Logo[] }) {
  const [paused, setPaused] = useState(false)
  const Icon = paused ? Play : Pause

  return (
    <nav aria-label="Television appearances" className="practice-press">
      <span className="practice-label">Featured in</span>
      <button
        type="button"
        className="press-toggle"
        data-paused={paused || undefined}
        aria-label={paused ? 'Play logo animation' : 'Pause logo animation'}
        onClick={() => setPaused((value) => !value)}
      >
        <Icon size={16} strokeWidth={1.5} aria-hidden />
      </button>
      <div className="press-window">
        <div className="press-track">
          {/* Wide screens show more than one full set. Only the first is in the tab order. */}
          {[0, 1, 2].map((copy) => (
            <div className="press-group" key={copy} aria-hidden={copy > 0 || undefined}>
              {logos.map(({ href, name, ...image }) => (
                <Link key={href} prefetch={false} href={href} tabIndex={copy ? -1 : undefined}>
                  <img {...image} alt={name} />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </nav>
  )
}
