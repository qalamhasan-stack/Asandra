'use client'

import Link from 'next/link'
import { ArrowDown, ArrowUp, ArrowRight, Play, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Particles from './Particles'
import { chapters } from './navigation'

const paths = [
  {
    name: 'Women',
    intro: 'From perimenopause to the years after menopause, always after a consultation and bloodwork.',
    links: chapters[1][2],
  },
  {
    name: 'Men',
    intro: 'A real conversation and bloodwork first, before any prescription.',
    links: chapters[2][2].map(([title, href]) => [
      title === 'TRT' ? 'Testosterone replacement therapy' : title,
      href,
    ]),
  },
  {
    name: 'Longevity',
    intro: 'For women and men who feel well and want to stay that way.',
    links: [['Longevity medicine', '/longevity'], ...chapters[3][2].slice(0, 2)],
  },
]
const clamp = (p: number) => Math.max(0, Math.min(1, p))
const ease = (t: number) => {
  const p = clamp(t)
  return p * p * (3 - 2 * p)
}

function Film({ url, cover }: { url: string; cover: React.ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null)
  const film = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(false)
  return (
    <>
      <button
        onClick={() => {
          modal.current?.showModal()
          film.current?.play().catch(() => {})
        }}
        className="film-button"
      >
        <span className="film-preview">
          {cover}
          <Play size={15} fill="currentColor" />
        </span>
        Watch film
      </button>
      <dialog
        className="film-modal"
        aria-label="AsandraMD film"
        ref={modal}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
        onClose={() => film.current?.pause()}
      >
        <div>
          <button
            title={muted ? 'Click for sound' : 'Mute'}
            onClick={() => {
              if (film.current) film.current.muted = !muted
            }}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />} {muted ? 'Sound off' : 'Sound on'}
          </button>
          <button aria-label="Close film" className="circle" onClick={() => modal.current?.close()}>
            <X size={23} />
          </button>
        </div>
        <video
          ref={film}
          controls
          playsInline
          preload="none"
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          src={url}
        />
      </dialog>
    </>
  )
}

const captions = [
  ['Estradiol', 'C₁₈H₂₄O₂'],
  ['Testosterone', 'C₁₉H₂₈O₂'],
  ['DNA', 'Double helix'],
]
const stackedQuery =
  '(prefers-reduced-motion: reduce), (max-height: 599px), (max-width: 350px) and (max-height: 700px)'
type ExperienceProps = { children: React.ReactNode; filmURL: string; filmCover: React.ReactNode }

export default function Experience({ children, filmURL, filmCover }: ExperienceProps) {
  const reel = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [index, setIndex] = useState(0)
  const [stacked, setStacked] = useState(false)

  useEffect(() => {
    const track = reel.current!
    const stage = frame.current!
    const media = matchMedia(stackedQuery)
    let scheduled = 0
    let last = -1
    let target = 0
    let previousFrame = 0
    let measure = true
    const draw = (now: number) => {
      scheduled = 0
      if (measure) {
        const top = -track.getBoundingClientRect().top
        const duration = track.offsetHeight - stage.offsetHeight
        target = media.matches || !duration ? 0 : clamp(top / duration) * 3
        measure = false
        setStacked(media.matches)
      }
      // Native scrolling owns the destination. Smooth the camera, copy and
      // particles together, with no queued tweens to unwind on reversal.
      const delta = target - last
      const dt = Math.min(50, now - previousFrame)
      previousFrame = now
      const follow = last >= 0 && !media.matches && Math.abs(delta) < 1.25 && Math.abs(delta) > 0.0004
      const p = follow ? last + delta * (1 - Math.exp(-dt / 74)) : target
      if (follow) scheduled = requestAnimationFrame(draw)
      if (last === p) return
      last = p
      progress.current = p
      setIndex(p < 0.29 ? 0 : Math.max(1, Math.round(p)))
      const set = (key: string, value: number) => stage.style.setProperty('--' + key, value.toFixed(4))
      set('intro-out', ease((p - 0.015) / 0.42))
      set('depart', ease((p - 0.025) / 0.42))
      set('enter', ease((p - 0.23) / 0.45))
      set('sweep', p / 3)
      for (let i = 1; i <= 3; i++) {
        const d = p - i
        set('fade' + i, 1 - ease((Math.abs(d) - 0.13) / 0.2))
        set('move' + i, Math.sign(d) * ease((Math.abs(d) - 0.23) / 0.5))
      }
    }
    const request = () => {
      measure = true
      if (!scheduled) scheduled = requestAnimationFrame(draw)
    }
    draw(performance.now())
    const observer = new ResizeObserver(request)
    observer.observe(track)
    window.addEventListener('scroll', request, { passive: true })
    media.addEventListener('change', request)
    return () => {
      cancelAnimationFrame(scheduled)
      window.removeEventListener('scroll', request)
      media.removeEventListener('change', request)
      observer.disconnect()
    }
  }, [])

  function go(i: number) {
    if (stacked) {
      document.getElementById('care-' + (i || 1))?.scrollIntoView()
      return
    }
    const track = reel.current!
    const distance = track.offsetHeight - frame.current!.offsetHeight
    window.scrollTo({
      top: track.getBoundingClientRect().top + window.scrollY + (distance * i) / 3,
      behavior: 'smooth',
    })
  }

  return (
    <section className="experience" ref={reel} aria-label="AsandraMD and care paths">
      <div className="stage" ref={frame} data-scene={index}>
        {children}
        <div className="model">
          <Particles progress={progress} />
        </div>
        <div className="intro" inert={index > 0}>
          <h1>
            Live longer.
            <br />
            <em>Live better.</em>
          </h1>
          <p>
            Physician-led hormone and longevity medicine,
            <br className="wide-break" /> led by{' '}
            <Link prefetch={false} href="/dr-asandra">
              Dr. Christopher Asandra.
            </Link>
          </p>
          <div className="intro-actions">
            <Link prefetch={false} href="/dr-asandra" className="pill">
              Meet Dr. Asandra
            </Link>
            <Film url={filmURL} cover={filmCover} />
          </div>
        </div>
        <div id="paths" className="paths" inert={!stacked && index === 0}>
          <div className="path-heading">
            <span>Three paths</span>
            <h2>One focus: you.</h2>
            <p>Choose where you are. Each path starts with a conversation and bloodwork.</p>
          </div>
          <div className="panels">
            {paths.map(({ name, intro, links }, i) => (
              <article key={name} id={'care-' + (i + 1)} inert={!stacked && index !== i + 1}>
                <h3>
                  {i < 2 ? (
                    <>
                      {'Hormone therapy'}
                      <br />
                      <em>for {name.toLowerCase()}.</em>
                    </>
                  ) : (
                    <>
                      Longevity
                      <br />
                      <em>medicine.</em>
                    </>
                  )}
                </h3>
                <p>{intro}</p>
                <ul>
                  {links.map(([title, href]) => (
                    <li key={title}>
                      <Link prefetch={false} href={href}>
                        {title}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link prefetch={false} className="text-link" href={'/' + name.toLowerCase()}>
                  Enter this chapter <ArrowRight />
                </Link>
              </article>
            ))}
          </div>
          <div
            className="specimen"
            role="img"
            aria-label={'Particle model of ' + captions[Math.max(0, index - 1)][0]}
          >
            {captions.map(([name, formula], i) => (
              <span key={name} aria-hidden="true">
                {name}
                <i />
                {formula}
              </span>
            ))}
          </div>
        </div>
        <div className="scene-controls">
          <div className="scene-steppers">
            {index > 0 && (
              <button className="circle" aria-label="Previous scene" onClick={() => go(index - 1)}>
                <ArrowUp size={18} />
              </button>
            )}
            <button
              className="scroll-cue"
              aria-label="Next scene"
              onClick={() =>
                index === 3 ? document.querySelector('#featured')?.scrollIntoView() : go(index + 1)
              }
            >
              <span className="circle">
                <svg aria-hidden="true" viewBox="0 0 44 44" fill="none" className="progress-ring">
                  <circle cx="22" cy="22" r="21" pathLength="1" />
                </svg>
                <ArrowDown size={18} />
              </span>
              <span>{index === 3 ? 'Meet Dr. Asandra' : 'Scroll to explore'}</span>
            </button>
          </div>
          <nav className="path-copy" aria-label="Care paths">
            {paths.map(({ name }, i) => (
              <button key={name} onClick={() => go(i + 1)} aria-pressed={index === i + 1}>
                {i === 2 ? name : 'For ' + name.toLowerCase()}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
