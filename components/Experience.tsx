'use client'

import Link from 'next/link'
import { ArrowDown, ArrowUp, ArrowRight, Play, Plus, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chapters } from './navigation'

const paths = [
  {
    name: 'Women',
    intro: 'From perimenopause to the years after menopause, always after a consultation and bloodwork.',
    detail: 'What wakes you in the night? Your sleep, symptoms and lab results help shape your care.',
    goal: 'Imagine waking up rested and taking the long way to the beach before breakfast.',
    links: chapters[1][2],
  },
  {
    name: 'Men',
    intro: 'A real conversation and bloodwork first, before any prescription.',
    detail:
      'You and Dr. Asandra review your results and discuss whether testosterone therapy fits your goals.',
    goal: 'Picture your first mile back on the coast, settling into a familiar stride.',
    links: chapters[2][2].map(([title, href]) => [
      title === 'TRT' ? 'Testosterone replacement therapy' : title,
      href,
    ]),
  },
  {
    name: 'Longevity',
    intro: 'For women and men who feel well and want to stay that way.',
    detail: 'Build a plan with Dr. Asandra around what you want to keep doing as you age.',
    goal: 'Picture the two of you on this same trail ten years from now.',
    links: chapters[3][2],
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

const beats = ['Consultation', 'Your care plan', 'Your goal']
const frameCount = paths.length * beats.length
const stackedQuery =
  '(prefers-reduced-motion: reduce), (max-height: 599px), (max-width: 350px) and (max-height: 700px)'
type ExperienceProps = {
  children: React.ReactNode
  filmURL: string
  filmCover: React.ReactNode
  stories: React.ReactNode[][]
}

export default function Experience({ children, filmURL, filmCover, stories }: ExperienceProps) {
  const reel = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [shot, setShot] = useState(0)
  const [topics, setTopics] = useState(false)
  const index = Math.ceil(shot / beats.length)
  const [stacked, setStacked] = useState(false)

  useEffect(() => {
    const track = reel.current!
    const stage = frame.current!
    const media = matchMedia(stackedQuery)
    const shots = stage.querySelectorAll<HTMLElement>('.shot')
    const intro = stage.querySelector<HTMLElement>('.intro')!
    const slider = stage.querySelector<HTMLInputElement>('.scrubber')!
    const strip = stage.querySelector<HTMLElement>('.cinemascope')!
    let raf = 0
    let last = -1
    let previousChapter = 0

    // Integer positions are the portrait, then three shots per chapter. Sample
    // the sticky distance directly so reversing never queues a second animation.
    function draw() {
      raf = 0
      const distance = track.offsetHeight - stage.offsetHeight
      const p =
        media.matches || distance <= 0 ? 0 : frameCount * clamp(-track.getBoundingClientRect().top / distance)
      if (p === last) return
      const current = Math.round(p)
      const chapter = Math.ceil(current / beats.length)
      if (current !== Math.round(last)) setShot(current)
      if (chapter !== previousChapter) setTopics(false)
      previousChapter = chapter
      last = p
      const enter = ease((p - 0.08) / 0.84)
      strip.style.setProperty('--entrance', String(enter))
      strip.style.setProperty('--cover', String(ease((p - 0.2) / 0.6)))
      intro.style.setProperty('--fade', String(1 - 0.32 * ease((p - 0.21) / 0.29)))
      intro.style.translate = '0 ' + -2 * enter + 'svh'
      slider.valueAsNumber = p
      slider.style.setProperty('--progress', (p * 100) / frameCount + '%')

      // One image passes in front of the other, keeping the faces distinct
      // even when paused mid-cut. Push into detail and withdraw on the coast.
      shots.forEach((layer, i) => {
        const offset = p - (i + 1)
        const visible = offset > -0.94 && offset < 0.94
        if (!visible) {
          if (layer.style.opacity) layer.style.opacity = ''
          return
        }
        layer.style.opacity = '1'
        const reveal = ease((offset + 0.8) / 0.6)
        const travel = ease((offset + 0.94) / 1.88)
        const beat = i % beats.length
        const zoom = beat === 2 ? 1 - travel : travel
        layer.style.clipPath = reveal === 1 ? 'none' : 'inset(0 0 0 ' + (1 - reveal) * 100 + '%)'
        layer.style.setProperty('--slide', String(1 - reveal))
        layer.style.setProperty('--cover', String(ease((offset - 0.2) / 0.6)))
        layer.style.setProperty('--zoom', String(1 + zoom * (beat === 1 ? 0.095 : 0.054)))
      })
      const rise = ease((p - (chapter - 1) * beats.length - 0.5) / 0.22)
      const leave = ease((p - chapter * beats.length - 0.28) / 0.22)
      stage.style.setProperty('--lift', (1 - rise - leave) * 8 + 'px')
      // Hold the heading and links between shots. Only the short caption changes.
      const cut = Math.abs(p - current)
      stage.style.setProperty('--caption', String(1 - 0.24 * ease((cut - 0.36) / 0.14)))
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    function resize() {
      setStacked(media.matches)
      last = -1
      request()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(track)
    observer.observe(stage)
    window.addEventListener('scroll', request, { passive: true })
    media.addEventListener('change', resize)
    setStacked(media.matches)
    draw()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', request)
      media.removeEventListener('change', resize)
      cancelAnimationFrame(raf)
    }
  }, [])

  function go(target: number, behavior: ScrollBehavior = 'smooth') {
    const track = reel.current!
    const distance = track.offsetHeight - frame.current!.offsetHeight
    window.scrollTo({
      top: track.getBoundingClientRect().top + window.scrollY + (distance * target) / frameCount,
      behavior,
    })
  }

  return (
    <section className="experience" ref={reel} aria-label="AsandraMD and care paths">
      <button className="skip motion-toggle" onClick={() => setPaused(!paused)}>
        {paused ? 'Resume background motion' : 'Pause background motion'}
      </button>
      <div className="stage" ref={frame} data-scene={index} data-paused={paused || undefined}>
        <div className="cinemascope">
          <div className="intro-art" aria-hidden={index !== 0}>
            {children}
          </div>
          <div className="treatment-shot" aria-hidden="true">
            {stories.flat().map((photo, i) => (
              <div className="shot" key={i} data-current={shot === i + 1 || undefined}>
                {photo}
              </div>
            ))}
          </div>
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
          <div className="path-heading" id="path-heading">
            <span>Three paths</span>
            <span>One focus: you.</span>
            <p>Choose where you are. Each path starts with a conversation and bloodwork.</p>
          </div>
          <div className="panels">
            {paths.map(({ name, intro, detail, goal, links }, i) => (
              <article key={name} id={'care-' + (i + 1)} inert={!stacked && index !== i + 1}>
                {stacked && <div className="path-still">{stories[i][2]}</div>}
                <div className="beat" aria-hidden="true">
                  {beats.map((name, j) => (
                    <span key={name} hidden={shot !== i * beats.length + j + 1}>
                      0{j + 1} <i /> {name}
                    </span>
                  ))}
                </div>
                <h2>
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
                </h2>
                <p className="path-story">
                  {[intro, detail, goal].map((line, j) => (
                    <span key={line} aria-hidden={!stacked && shot !== i * beats.length + j + 1}>
                      {line}
                    </span>
                  ))}
                </p>
                <div className="care-actions">
                  <Link prefetch={false} className="pill" href={'/' + name.toLowerCase()}>
                    <span className="sr">Enter this chapter </span>
                    {i === 2 ? 'Longevity care' : name + '’s health'} <ArrowRight aria-hidden />
                  </Link>
                  {!stacked && (
                    <button
                      type="button"
                      aria-expanded={topics && index === i + 1}
                      aria-controls={'topics-' + i}
                      onClick={() => setTopics(!topics)}
                    >
                      Topics <Plus aria-hidden size={16} />
                    </button>
                  )}
                </div>
                <ul id={'topics-' + i} hidden={!stacked && !(topics && index === i + 1)}>
                  {links.map(([title, href]) => (
                    <li key={title}>
                      <Link prefetch={false} href={href}>
                        {title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
        <div className="scene-controls">
          <input
            className="scrubber"
            type="range"
            aria-label="Treatment sequence"
            aria-valuetext={
              shot ? paths[index - 1].name + ', ' + beats[(shot - 1) % beats.length] : 'Meet Dr. Asandra'
            }
            min={0}
            max={frameCount}
            defaultValue={0}
            step="any"
            onInput={(event) => go(event.currentTarget.valueAsNumber, 'instant')}
            onKeyDown={(event) => {
              const { key } = event
              if (!key.startsWith('Arrow')) return
              event.preventDefault()
              const step = key === 'ArrowRight' || key === 'ArrowUp' ? 1 : -1
              go(Math.max(0, Math.min(frameCount, shot + step)), 'instant')
            }}
          />
          <div className="scene-steppers">
            {index > 0 && (
              <button className="circle" aria-label="Previous scene" onClick={() => go(shot - 1)}>
                <ArrowUp size={18} />
              </button>
            )}
            <button
              className="scroll-cue"
              aria-label="Next scene"
              onClick={() =>
                shot === frameCount ? document.querySelector('#featured')?.scrollIntoView() : go(shot + 1)
              }
            >
              <ArrowDown size={18} />
              <span>{shot === frameCount ? 'Meet Dr. Asandra' : 'Scroll to explore'}</span>
            </button>
          </div>
          <nav className="path-copy" aria-label="Care paths" aria-describedby="path-heading">
            {paths.map(({ name }, i) => (
              <button key={name} onClick={() => go(i * beats.length + 1)} aria-pressed={index === i + 1}>
                {i === 2 ? name : 'For ' + name.toLowerCase()}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
