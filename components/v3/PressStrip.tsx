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
      <span className="practice-label">As seen in</span>
      <button
        type="button"
        className="press-toggle"
        aria-label={paused ? 'Play logo animation' : 'Pause logo animation'}
        onClick={() => setPaused((value) => !value)}
      >
        <Icon size={16} strokeWidth={1.5} aria-hidden />
      </button>
      <div className="press-window">
        <div className="press-track" data-paused={paused || undefined}>
          {/* Repeat the artwork for a seamless loop, with one set of keyboard stops. */}
          {[false, true].map((copy) => (
            <div className="press-group" key={String(copy)} aria-hidden={copy || undefined}>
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
