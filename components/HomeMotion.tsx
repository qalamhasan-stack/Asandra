'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Children, type ReactNode, useEffect, useRef, useState } from 'react'

const clamp = (t: number) => Math.min(1, Math.max(0, t))
function ease(t: number) {
  const v = clamp(t)
  return v * v * (3 - 2 * v)
}

// Batch geometry reads before writing styles. On scroll back every frame is
// sampled from document position, including the intervening steps and masks.
export default function HomeMotion({ children }: { children: ReactNode }) {
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.querySelector<HTMLElement>('.page-index')!
    const press = root.querySelector<HTMLElement>('#featured')!
    const steps = root.querySelector<HTMLElement>('#how')!
    const places = root.querySelector<HTMLElement>('#locations')!
    const stage = steps.querySelector<HTMLElement>('.steps-stage')!
    const list = steps.querySelector<HTMLElement>('.steps-list')!
    const rows = [...list.children]
    const offices = [...places.querySelectorAll<HTMLElement>('.place')]
    const art = places.querySelector<HTMLElement>('.places-art')!
    const counter = steps.querySelector<HTMLElement>('.step-count')!
    const photos = steps.querySelectorAll<HTMLImageElement>('.step-photos img')
    let lastPosition = -1
    function showStep(progress: number, reduce: boolean) {
      const position = reduce ? -1 : progress * (rows.length - 1)
      if (position === lastPosition) return
      const step = Math.round(position)
      list.style.setProperty('--progress', String(progress))
      // Dissolve over the middle of each interval, keeping an opaque frame underneath.
      photos.forEach((photo, i) => {
        const offset = position - i
        photo.style.opacity = offset > 0.7 ? '0' : String(ease((offset + 0.7) / 0.4))
        photo.style.transform = `scale(${1 + 0.03 * ease((offset + 0.7) / 1.4)})`
      })
      if (step !== Math.round(lastPosition)) {
        if (!reduce)
          counter.textContent = `${String(step + 1).padStart(2, '0')} / ${String(rows.length).padStart(2, '0')}`
        rows.forEach((row, i) => {
          row.toggleAttribute('data-current', i === step)
          if (i === step) row.setAttribute('aria-current', 'step')
          else row.removeAttribute('aria-current')
        })
      }
      if (Math.ceil(position) !== Math.ceil(lastPosition)) {
        rows.forEach((row, i) => row.toggleAttribute('data-past', i < position))
      }
      lastPosition = position
    }
    const nodes = [
      ...document.querySelectorAll<HTMLElement>(
        [
          '#doctor .physician',
          '#doctor .numbers',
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
      const track = steps.getBoundingClientRect()
      const panel = stage.getBoundingClientRect()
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
      // Sample the photos, counter and timeline from the same sticky offset.
      const travel = track.height - panel.height
      showStep(!reduce && travel > 0 ? clamp((panel.top - track.top) / travel) : 0, reduce)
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
    const resize = new ResizeObserver(request)
    resize.observe(root)
    resize.observe(stage)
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
  return children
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
        if (media.matches || i === now) quote.removeAttribute('aria-hidden')
        else quote.setAttribute('aria-hidden', 'true')
      })
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    function reset() {
      current = -1
      request()
    }
    media.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      media.removeEventListener('change', reset)
    }
  }, [count])
  function select(i: number) {
    const el = track.current!
    const start = el.getBoundingClientRect().top + scrollY
    const distance = el.offsetHeight - reel.current!.offsetHeight
    window.scrollTo({ top: start + (distance * ((i + count) % count)) / (count - 1), behavior: 'smooth' })
  }
  return (
    <section id="words" className="reviews" ref={track} aria-label="Patient reviews">
      <div className="review-stage" ref={reel}>
        {label}
        <div className="review-quotes">{children}</div>
        <div className="review-controls">
          <button className="circle" aria-label="Previous review" onClick={() => select(index - 1)}>
            <ArrowLeft aria-hidden size={18} />
          </button>
          <span aria-live="polite" aria-atomic="true">
            0{index + 1} <i /> <small className="sr">of </small>0{count}
          </span>
          <button className="circle" aria-label="Next review" onClick={() => select(index + 1)}>
            <ArrowRight aria-hidden size={18} />
          </button>
        </div>
        {note}
      </div>
    </section>
  )
}
