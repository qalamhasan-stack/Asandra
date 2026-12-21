'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Children, type ReactNode, useEffect, useRef, useState } from 'react'
import Particles from './Particles'
import { createStepParticles } from './stepParticles'

const clamp = (t: number) => Math.min(1, Math.max(0, t))
function ease(t: number) {
  const v = clamp(t)
  return v * v * (3 - 2 * v)
}

// Batch geometry reads before writing styles. On scroll back every frame is
// sampled from document position, including the intervening steps and masks.
export default function HomeMotion() {
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.querySelector<HTMLElement>('.page-index')!
    const press = root.querySelector<HTMLElement>('#featured')!
    const steps = root.querySelector<HTMLElement>('#how')!
    const places = root.querySelector<HTMLElement>('#locations')!
    const rows = [...steps.querySelectorAll<HTMLElement>('#how > div:nth-child(2) > div')]
    const offices = [...places.querySelectorAll<HTMLElement>('.place')]
    const art = places.querySelector<HTMLElement>('.places-art')!
    const marker = steps.querySelector<HTMLElement>('.dial-step')!
    const canvas = steps.querySelector<HTMLCanvasElement>('.care-dial canvas')!
    const hand = steps.querySelector<SVGGElement>('.dial-hand')!
    const ticks = steps.querySelector<SVGCircleElement>('.dial-progress')!
    const family = getComputedStyle(marker).fontFamily
    let particles: ReturnType<typeof createStepParticles> | undefined
    let dialWidth = 0
    let lastStep = -1
    const nodes = [
      ...document.querySelectorAll<HTMLElement>(
        [
          '#doctor > div:first-child',
          '#doctor .numbers > div',
          '.page-index .feature-row',
          '#journal > div:first-child > div:nth-child(2) a',
          '#journal > div:first-child > div:first-child',
          '#locations .places-intro',
          '.closing',
          'footer nav',
        ].join(','),
      ),
    ]
    const active = new Set<HTMLElement>()
    let raf = 0
    function draw() {
      raf = 0
      const vh = window.innerHeight
      const bounds = [...active].map((node) => ({ node, box: node.getBoundingClientRect() }))
      const positions = rows.map((row) => row.getBoundingClientRect())
      const officesPos = offices.map((row) => row.getBoundingClientRect())
      const reduce = media.matches
      root.toggleAttribute('data-motion', !reduce)
      for (const { node, box } of bounds) {
        const travel = clamp((vh - box.top) / (vh + box.height))
        const rise = ease((vh * 0.99 - box.top) / Math.min(vh * 0.34, box.height * 0.72 + 80))
        node.style.setProperty('--rise', reduce ? '1' : rise.toFixed(4))
        node.style.setProperty('--travel', reduce ? '.5' : travel.toFixed(4))
      }
      const anchor = vh * 0.53
      // Adjacent centers keep the dial in sync even when a step wraps.
      const centers = positions.map((box) => box.top + box.height / 2)
      let position = 0
      for (let i = 1; i < centers.length; i++) {
        position += clamp((anchor - centers[i - 1]) / Math.max(1, centers[i] - centers[i - 1]))
      }
      const step = Math.round(position)
      if (step !== lastStep) {
        lastStep = step
        marker.textContent = String(step + 1)
        rows.forEach((row, i) => {
          row.toggleAttribute('data-current', i === step)
          row.toggleAttribute('data-past', i < step)
        })
      }
      if (!reduce && dialWidth && positions[0].top < vh * 1.5 && positions.at(-1)!.bottom > 0) {
        const progress = position / (rows.length - 1)
        hand.style.transform = `rotate(${progress * 360}deg)`
        ticks.style.strokeDashoffset = String(1 - progress)
        if (particles === undefined) {
          particles = createStepParticles(canvas, rows.length, family)
          marker.hidden = !!particles
        }
        particles?.(position, Math.round(dialWidth * Math.min(3, devicePixelRatio)))
      }
      let current = 0
      for (let i = 1; i < offices.length; i++) {
        const entry = ease(
          (anchor - officesPos[i].top + officesPos[i].height * 0.23) / (officesPos[i].height * 0.5),
        )
        if (entry >= 0.5) current = i
        art.style.setProperty('--place' + i, (reduce ? 0 : entry).toFixed(4))
      }
      offices.forEach((office, i) => office.toggleAttribute('data-current', current === i))
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) active.add(e.target as HTMLElement)
          else active.delete(e.target as HTMLElement)
        }
        request()
      },
      { rootMargin: '50% 0px' },
    )
    nodes.forEach((node) => observer.observe(node))
    const pressObserver = new IntersectionObserver(([entry]) => {
      press.toggleAttribute('data-visible', entry.isIntersecting)
      if (entry.isIntersecting) press.setAttribute('data-seen', '')
    })
    function revealLogo(event: FocusEvent) {
      const link = event.target
      if (link instanceof HTMLAnchorElement && link.matches(':focus-visible')) {
        link.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
      }
    }
    press.addEventListener('focusin', revealLogo)
    pressObserver.observe(press)
    const resize = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === canvas) dialWidth = entry.contentRect.width
      }
      request()
    })
    resize.observe(root)
    resize.observe(canvas)
    draw()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    media.addEventListener('change', request)
    return () => {
      observer.disconnect()
      pressObserver.disconnect()
      press.removeEventListener('focusin', revealLogo)
      resize.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      media.removeEventListener('change', request)
      for (const node of nodes) {
        node.style.removeProperty('--rise')
        node.style.removeProperty('--travel')
      }
    }
  }, [])
  return null
}

export function CareDial() {
  return (
    <div className="care-dial" aria-hidden="true">
      <svg viewBox="0 0 240 240" fill="none">
        <circle cx="120" cy="120" r="117" stroke="currentColor" opacity=".18" />
        <circle
          cx="120"
          cy="120"
          r="99"
          stroke="currentColor"
          opacity=".2"
          strokeWidth="8"
          strokeDasharray="1 4.18"
        />
        <defs>
          <mask id="tick-mask">
            <circle
              className="dial-progress"
              cx="120"
              cy="120"
              r="99"
              pathLength="1"
              strokeDasharray="1"
              stroke="white"
              strokeWidth="16"
              transform="rotate(-90 120 120)"
            />
          </mask>
        </defs>
        <circle
          mask="url(#tick-mask)"
          cx="120"
          cy="120"
          r="99"
          stroke="currentColor"
          strokeWidth="8"
          strokeDasharray="1 4.18"
        />
        <g className="dial-hand">
          <circle cx="120" cy="3" r="3" fill="currentColor" />
          <path d="M120 3 V38" stroke="currentColor" />
        </g>
      </svg>
      <canvas width="240" height="240" />
      <span className="dial-step">1</span>
    </div>
  )
}

export function ReviewReel({
  children,
  label,
  note,
}: {
  children: ReactNode
  label: ReactNode
  note: ReactNode
}) {
  const track = useRef<HTMLElement>(null)
  const reel = useRef<HTMLDivElement>(null)
  const count = Children.count(children)
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const outer = track.current!
    const frame = reel.current!
    const media = matchMedia('(prefers-reduced-motion: reduce), (max-height: 550px)')
    let raf = 0
    let current = -1
    function draw() {
      raf = 0
      const duration = outer.offsetHeight - frame.offsetHeight
      const p = media.matches
        ? 0
        : clamp(-outer.getBoundingClientRect().top / Math.max(duration, 1)) * (count - 1)
      if (p === current) return
      current = p
      const now = Math.round(p)
      setIndex(now)
      frame.style.setProperty('--reel', p.toFixed(4))
      frame.querySelectorAll('figure').forEach((quote, i) => {
        const d = p - i
        const t = ease((Math.abs(d) - 0.21) / 0.5)
        quote.style.setProperty('--slide', (Math.sign(d) * t).toFixed(4))
        quote.style.setProperty('--opacity', i === now ? '1' : '0')
        quote.toggleAttribute('data-away', i !== now)
      })
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    media.addEventListener('change', request)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      media.removeEventListener('change', request)
    }
  }, [count])
  function select(i: number) {
    const el = track.current!
    const start = el.getBoundingClientRect().top + scrollY
    const distance = el.offsetHeight - reel.current!.offsetHeight
    window.scrollTo({ top: start + (distance * ((i + count) % count)) / (count - 1), behavior: 'smooth' })
  }
  return (
    <section id="words" className="reviews" ref={track}>
      <div className="review-stage" ref={reel}>
        <Particles />
        {label}
        <div className="review-quotes">{children}</div>
        <div className="review-controls">
          <button className="circle" aria-label="Previous review" onClick={() => select(index - 1)}>
            <ArrowLeft size={18} />
          </button>
          <span aria-live="polite">
            0{index + 1} <i /> 0{count}
          </span>
          <button className="circle" aria-label="Next review" onClick={() => select(index + 1)}>
            <ArrowRight size={18} />
          </button>
        </div>
        {note}
      </div>
    </section>
  )
}
