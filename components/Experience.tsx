'use client'

import Link from 'next/link'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Play, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Molecule from './Molecule'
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

function Film({ url }: { url: string }) {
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
        <span className="circle">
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

export default function Experience({
  children,
  filmURL,
  placeholder,
}: {
  children: React.ReactNode
  filmURL: string
  placeholder: React.ReactNode
}) {
  const reel = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [index, setIndex] = useState(0)
  const [stacked, setStacked] = useState(false)
  const [visible, setVisible] = useState(false)

  // One continuous distance drives the portrait, camera, chapter copy and controls.
  useEffect(() => {
    const track = reel.current!
    const stage = frame.current!
    const media = matchMedia(
      '(prefers-reduced-motion: reduce), (max-height: 630px), (max-width: 350px) and (max-height: 730px)',
    )
    let scheduled = 0
    const draw = () => {
      scheduled = 0
      const top = -track.getBoundingClientRect().top
      const duration = track.offsetHeight - stage.offsetHeight
      const pos = media.matches || !duration ? 0 : clamp(top / duration) * 3
      const next = Math.round(pos)
      const t = ease((pos - 0.09) / 0.57)
      progress.current = clamp((pos - 0.2) / 2.8)
      setStacked(media.matches)
      if (pos > 0.04 || media.matches) setVisible(true)
      setIndex(next)
      stage.style.setProperty('--t', String(t))
      stage.style.setProperty('--arrive', String(ease((pos - 0.3) / 0.44)))
      stage.style.setProperty('--played', String((pos + 1) / 4))
    }
    const request = () => {
      if (!scheduled) scheduled = requestAnimationFrame(draw)
    }
    draw()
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
    const track = reel.current!
    if (stacked) {
      document.getElementById('paths')?.scrollIntoView()
      return
    }
    const distance = track.offsetHeight - frame.current!.offsetHeight
    window.scrollTo({ top: track.offsetTop + (distance * i) / 3, behavior: 'smooth' })
  }

  return (
    <section className="experience" ref={reel} aria-label="AsandraMD and care paths">
      <div className="stage" ref={frame}>
        {children}
        <div className="dust" aria-hidden="true">
          {Array.from({ length: 52 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37.63) % 100) + '%',
                top: ((i * i * 4.38) % 98) + '%',
                width: i % 7 === 0 ? 4 : i % 4 === 0 ? 2 : 1,
                animationDelay: (i % 16) - 16 + 's',
              }}
            />
          ))}
        </div>
        <div className="intro" inert={index > 0}>
          <h1>
            Live longer.
            <br />
            <em>Live better.</em>
          </h1>
          <p>
            Physician-led hormone and longevity medicine,
            <br className="wide-break" /> led by Dr. Christopher Asandra.
          </p>
          <div className="intro-actions">
            <Link prefetch={false} className="pill" href="/request">
              Request a consultation <ArrowUpRight />
            </Link>
            <Film url={filmURL} />
          </div>
        </div>
        <div id="paths" className="paths" inert={!stacked && index === 0}>
          <div className="model" role="img" aria-label="Three-dimensional model of estradiol">
            {visible && (
              <>
                <div className="model-wait">{placeholder}</div>
                <Molecule progress={progress} />
              </>
            )}
          </div>
          <div className="path-copy">
            <span className="label">Three paths</span>
            <h2>
              One focus: <em>you.</em>
            </h2>
            <p>Choose where you are. Each path starts with a conversation and bloodwork.</p>
            <nav aria-label="Care paths">
              {paths.map(({ name }, i) => (
                <button key={name} onClick={() => go(i + 1)} aria-pressed={index === i + 1}>
                  {i < 2 ? 'For ' + name.toLowerCase() : name}
                </button>
              ))}
            </nav>
            <div className="panels">
              {paths.map(({ name, links, intro }, i) => (
                <article key={name} inert={!stacked && index !== i + 1}>
                  <h3>{name}</h3>
                  <p>{intro}</p>
                  <ul>
                    {links.map(([title, href]) => (
                      <li key={title}>
                        <Link prefetch={false} href={href}>
                          {title} <ArrowUpRight size={16} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link prefetch={false} href={'/' + name.toLowerCase()} className="text-link">
                    Enter this chapter <ArrowRight />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
        <div className="scene-controls">
          <button
            className="scroll-cue"
            onClick={() =>
              index === 3 ? document.querySelector('#featured')?.scrollIntoView() : go(index + 1)
            }
          >
            <span>
              <ArrowDown size={18} />
            </span>
            Scroll to explore
          </button>
          <div className="scene-pager">
            <span aria-live="polite">
              0{index + 1}
              <span className="sr"> {index ? paths[index - 1].name : 'Dr. Asandra'}</span>
            </span>
            <div className="scene-track">
              <i />
            </div>
            <span>04</span>
            <button className="circle" aria-label="Previous scene" onClick={() => go((index + 3) % 4)}>
              <ArrowLeft size={19} />
            </button>
            <button className="circle" aria-label="Next scene" onClick={() => go((index + 1) % 4)}>
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
