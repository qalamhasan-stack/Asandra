'use client'

import Link from 'next/link'
import { ArrowDown, ArrowLeft, LayoutGrid, ArrowRight, Play, Plus, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  camera,
  clamp,
  destinations,
  poster,
  sample,
  stops,
  thumbnail,
  chapters as filmChapters,
  chapterOf,
  travel,
} from './sequence'
import { Story } from './HomeMotion'
import { chapters } from './navigation'

const paths = [
  {
    name: 'Women',
    title: ['A morning', 'to yourself.'],
    intro: 'From perimenopause to the years after menopause, always after a consultation and bloodwork.',
    detail: 'What wakes you in the night? Your sleep, symptoms and lab results help shape your care.',
    goal: 'Imagine waking up rested and taking the long way to the beach before breakfast.',
    links: chapters[1][2],
  },
  {
    name: 'Men',
    title: ['Back in', 'your stride.'],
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
    title: ['More time', 'together.'],
    intro: 'For women and men who feel well and want to stay that way.',
    detail: 'Build a plan with Dr. Asandra around what you want to keep doing as you age.',
    goal: 'Picture the two of you walking this same stretch of beach ten years from now.',
    links: chapters[3][2],
  },
]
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

const stackedQuery =
  '(prefers-reduced-motion: reduce), (max-height: 599px), (max-width: 350px) and (max-height: 700px)'
type ExperienceProps = {
  children: React.ReactNode
  filmURL: string
  practice: React.ReactNode
  filmCover: React.ReactNode
}

export default function Experience({ children, practice, filmURL, filmCover }: ExperienceProps) {
  const reel = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [scene, setScene] = useState(0)
  const [paused, setPaused] = useState(false)
  const [stacked, setStacked] = useState(false)
  const [topics, setTopics] = useState(false)
  const last = stops.length - 1
  const nav = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDialogElement>(null)
  const chapter = chapterOf(scene)
  useEffect(() => {
    const track = reel.current!
    const stage = frame.current!
    const slider = stage.querySelector<HTMLInputElement>('.scrubber')!
    const media = matchMedia(stackedQuery)
    const player = camera(stage)
    const rail = nav.current!
    let itemWidth = 0,
      center = 0
    let raf = 0
    let prev = -1
    let current = -1
    function draw() {
      raf = 0
      const length = track.offsetHeight - stage.offsetHeight
      const p = media.matches || length <= 0 ? 0 : clamp(-track.getBoundingClientRect().top / length)
      if (p === prev) return
      prev = p
      const { scene, frame, lift, opacity, detail, rail: position } = sample(p)
      if (!media.matches) {
        if (!itemWidth) {
          itemWidth = rail.children[0].getBoundingClientRect().width
          center = (rail.clientWidth - itemWidth) / 2
        }
        rail.scrollLeft = (paused ? chapterOf(scene) : position) * itemWidth - center
      }
      if (current !== scene) {
        current = scene
        setScene(scene)
        setTopics(false)
      }
      slider.valueAsNumber = p
      slider.style.setProperty('--progress', p * 100 + '%')
      stage.style.setProperty('--lift', paused || detail ? '0px' : lift * 12 + 'px')
      stage.style.setProperty('--caption', paused || detail ? '1' : String(opacity))
      stage.style.setProperty('--detail', !paused && detail ? String(opacity) : '1')
      stage.toggleAttribute('data-travel', !paused && !detail && opacity < 0.25)
      player.draw(frame, paused || media.matches)
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    function resize() {
      itemWidth = 0
      prev = -1
      setStacked(media.matches)
      schedule()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(track)
    observer.observe(stage)
    observer.observe(rail)
    media.addEventListener('change', resize)
    window.addEventListener('scroll', schedule, { passive: true })
    function anchor() {
      if (media.matches) return
      const target: Record<string, number> = {
        visit: 1,
        'care-1': 2,
        'care-2': 3,
        'care-3': 4,
        doctor: 5,
        featured: 6,
        media: 6,
        how: 7,
        words: 13,
        journal: 16,
        locations: 17,
        consultation: 20,
      }
      const at = target[location.hash.slice(1)]
      if (typeof at === 'number') seek(destinations[at], 'instant')
    }
    window.addEventListener('hashchange', anchor)
    setStacked(media.matches)
    if (!paused && window.scrollY === 0) anchor()
    draw()
    return () => {
      cancelAnimationFrame(raf)
      player.dispose()
      observer.disconnect()
      media.removeEventListener('change', resize)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('hashchange', anchor)
    }
  }, [paused])

  function seek(position: number, behavior: ScrollBehavior = 'smooth') {
    const track = reel.current!
    const distance = track.offsetHeight - frame.current!.offsetHeight
    window.scrollTo({
      top: track.getBoundingClientRect().top + window.scrollY + distance * clamp(position),
      behavior,
    })
  }

  return (
    <section
      className="experience"
      ref={reel}
      aria-label="AsandraMD and care paths"
      style={{ '--travel-height': (1 + travel) * 100 + 'svh' } as React.CSSProperties}
    >
      <a className="skip" href="#site-footer">
        Skip the film sequence
      </a>
      <button className="skip motion-toggle" onClick={() => setPaused(!paused)}>
        {paused ? 'Resume background motion' : 'Pause background motion'}
      </button>
      <div
        className="stage"
        ref={frame}
        data-scene={scene}
        data-paused={paused || undefined}
        data-stacked={stacked || undefined}
      >
        <div className="cinemascope">
          <div className="intro-art" aria-hidden={scene !== 0}>
            {children}
          </div>
          <canvas width="0" height="0" aria-hidden="true" />
          {paused && !stacked && scene !== 0 && <img src={poster(scene)} alt="" />}
        </div>
        <div className="scenes">
          <div className="intro scene" inert={!stacked && scene !== 0}>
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
                Meet Dr. Asandra <ArrowRight aria-hidden />
              </Link>
              <Film url={filmURL} cover={filmCover} />
            </div>
          </div>
          <div id="visit" className="scene" inert={!stacked && scene !== 1}>
            {stacked && (
              <div className="path-still">
                <img loading="lazy" alt="" src={poster(1)} />
              </div>
            )}
            <div className="beat">Inside the practice</div>
            <h2>
              Three paths
              <br />
              <em>One focus: you.</em>
            </h2>
            <p>Choose where you are. Each path starts with a conversation and bloodwork.</p>
            <Link className="pill" prefetch={false} href="/how-it-works">
              How it works <ArrowRight aria-hidden />
            </Link>
          </div>
          <div id="paths" className="panels">
            {paths.map(({ name, title, goal, links, intro, detail }, i) => {
              const show = stacked || (topics && scene === i + 2)
              return (
                <article
                  className="scene"
                  key={name}
                  id={'care-' + (i + 1)}
                  inert={!stacked && scene !== i + 2}
                >
                  {stacked && (
                    <div className="path-still">
                      <img alt="" loading="lazy" src={poster(i + 2)} />
                    </div>
                  )}
                  <div className="beat">
                    {i === 2
                      ? 'Longevity medicine'
                      : i === 0
                        ? 'For women · Hormone therapy'
                        : 'For men · Hormone therapy'}
                  </div>
                  <h2>
                    {title[0]}
                    <br />
                    <em>{title[1]}</em>
                  </h2>
                  <p hidden={!stacked && show}>{goal}</p>
                  <div className="care-actions">
                    <Link className="pill" prefetch={false} href={'/' + name.toLowerCase()}>
                      <span className="sr">Enter this chapter </span>
                      {i === 2 ? 'Longevity care' : name + '’s health'} <ArrowRight aria-hidden />
                    </Link>
                    {!stacked && (
                      <button
                        type="button"
                        aria-expanded={show}
                        aria-controls={'topics-' + i}
                        onClick={() => setTopics(!topics)}
                      >
                        {show ? 'Close topics' : 'Topics'} <Plus size={16} aria-hidden />
                      </button>
                    )}
                  </div>
                  <div id={'topics-' + i} className="story-details" hidden={!show}>
                    <p>
                      {intro} {detail}
                    </p>
                    <ul>
                      {links.map(([label, href]) => (
                        <li key={href}>
                          <Link prefetch={false} href={href}>
                            {label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              )
            })}
          </div>
          <Story.Provider value={{ scene, stacked, go: (i) => seek(destinations[i]) }}>
            {practice}
          </Story.Provider>
        </div>
        <div className="scene-controls">
          <button
            type="button"
            className="chapter-index"
            aria-label="All chapters"
            onClick={() => menu.current?.showModal()}
            aria-haspopup="dialog"
          >
            <LayoutGrid size={18} aria-hidden />
            <span>Chapters</span>
          </button>
          <nav className="path-copy" ref={nav} aria-label="Film chapters">
            {filmChapters.map(([i, name], current) => (
              <button
                type="button"
                key={name}
                aria-label={name}
                aria-pressed={current === chapter}
                onClick={() => seek(destinations[i])}
              >
                <span aria-hidden>{String(current + 1).padStart(2, '0')}</span>
                <span className="chapter-still" aria-hidden style={thumbnail(i)} />
                <span>{name}</span>
              </button>
            ))}
          </nav>
          <dialog
            ref={menu}
            className="film-index"
            aria-label="All chapters"
            onClick={(e) => {
              if (e.target === menu.current) menu.current.close()
            }}
          >
            <div className="collection-body">
              <header>
                <span className="label">Chapters</span>
                <button
                  type="button"
                  className="circle"
                  aria-label="Close chapters"
                  onClick={() => menu.current?.close()}
                >
                  <X size={22} />
                </button>
              </header>
              <div className="film-grid">
                {filmChapters.map(([i, name], index) => (
                  <button
                    key={name}
                    type="button"
                    aria-current={index === chapter ? 'step' : undefined}
                    onClick={() => {
                      menu.current?.close()
                      seek(destinations[i], 'instant')
                    }}
                  >
                    <span className="contact-print" style={thumbnail(i)} />
                    <span>
                      {String(index + 1).padStart(2, '0')} &nbsp; {name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </dialog>
          <input
            className="scrubber"
            type="range"
            min="0"
            max="1"
            step="any"
            defaultValue="0"
            aria-label="Treatment sequence"
            aria-valuetext={stops[scene]}
            onInput={(e) => seek(e.currentTarget.valueAsNumber, 'instant')}
            onKeyDown={(e) => {
              const moves: Record<string, number> = {
                ArrowRight: 0.01,
                ArrowUp: 0.01,
                ArrowLeft: -0.01,
                ArrowDown: -0.01,
                PageUp: 0.1,
                PageDown: -0.1,
                Home: -1,
                End: 1,
              }
              if (e.key in moves) {
                e.preventDefault()
                seek(e.currentTarget.valueAsNumber + moves[e.key], 'instant')
              }
            }}
          />
          <div className="scene-steppers">
            <button
              className="circle"
              type="button"
              aria-label="Previous scene"
              disabled={!scene}
              onClick={() => seek(destinations[scene - 1])}
            >
              <ArrowLeft size={19} />
            </button>
            <button
              className="scroll-cue"
              type="button"
              aria-label="Next scene"
              onClick={() =>
                scene === last
                  ? document.getElementById('site-footer')?.scrollIntoView()
                  : seek(destinations[scene + 1])
              }
            >
              <span>{scene === last ? 'Footer' : scene === 0 ? 'Scroll to explore' : 'Next scene'}</span>
              <ArrowDown size={18} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
