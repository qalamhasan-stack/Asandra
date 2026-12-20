'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

type Item = { id: string; text: string }

export default function Contents({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState(0)
  const drawer = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    function followAnchor() {
      const faq = document.getElementById(window.location.hash.slice(1))
      if (faq instanceof HTMLDetailsElement) {
        faq.open = true
        requestAnimationFrame(() => faq.scrollIntoView({ block: 'start', behavior: 'instant' }))
      }
    }
    if (drawer.current) drawer.current.open = !matchMedia('(max-width: 760px)').matches
    followAnchor()
    window.addEventListener('hashchange', followAnchor)
    const heads = items.map(({ id }) => document.getElementById(id))
    function read() {
      let active = 0
      for (let i = 1; i < heads.length; i++) {
        if ((heads[i]?.getBoundingClientRect().top ?? Infinity) > 150) break
        active = i
      }
      setCurrent(active)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => {
      window.removeEventListener('hashchange', followAnchor)
      window.removeEventListener('scroll', read)
    }
  }, [items])
  if (items.length < 3) return null
  return (
    <nav aria-label="On this page" className="contents">
      <details ref={drawer} open>
        <summary className="label">
          On this page
          <ChevronDown size={16} />
        </summary>
        {items.map(({ id, text }, i) => (
          <a key={id} aria-current={current === i ? 'location' : undefined} href={'#' + id}>
            {text}
          </a>
        ))}
      </details>
    </nav>
  )
}
