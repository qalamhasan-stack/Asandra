'use client'

import Link from 'next/link'
import { ArrowDown, ArrowUp, ArrowRight, Play, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Particles, { type Camera, followProgress, useBackgroundMotion } from './Particles'
import { chapters } from './navigation'
import { samplePhotograph } from './treatmentScene'

const paths = [
  {
    name: 'Women',
    intro: 'From perimenopause to the years after menopause, always after a consultation and bloodwork.',
    goal: 'What would a restful night change about your morning? Tell Dr. Asandra how you feel when you wake up.',
    links: chapters[1][2],
  },
  {
    name: 'Men',
    intro: 'A real conversation and bloodwork first, before any prescription.',
    goal: 'Maybe you miss your morning run. Talk with Dr. Asandra about changes in energy, strength and recovery.',
    links: chapters[2][2].map(([title, href]) => [
      title === 'TRT' ? 'Testosterone replacement therapy' : title,
      href,
    ]),
  },
  {
    name: 'Longevity',
    intro: 'For women and men who feel well and want to stay that way.',
    goal: 'Think of a walk you want to keep taking together. What would you like to be doing ten years from now?',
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

const captions = [
  ['Estradiol', 'C₁₈H₂₄O₂'],
  ['Testosterone', 'C₁₉H₂₈O₂'],
  ['DNA', 'Double helix'],
]
const stackedQuery =
  '(prefers-reduced-motion: reduce), (max-height: 599px), (max-width: 350px) and (max-height: 700px)'
type ExperienceProps = {
  children: React.ReactNode
  filmURL: string
  filmCover: React.ReactNode
  stills: React.ReactNode[]
}

export default function Experience({ children, filmURL, filmCover, stills }: ExperienceProps) {
  const reel = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [camera] = useState<Camera>(() => ({ progress: 0, depart: 0 }))
  const [paused, setPaused] = useBackgroundMotion()
  const [index, setIndex] = useState(0)
  const [stacked, setStacked] = useState(false)

  useEffect(() => {
    const track = reel.current!
    const stage = frame.current!
    const art = stage.querySelector<HTMLElement>('.intro-art')!
    const media = matchMedia(stackedQuery)

    const intro = stage.querySelector<HTMLElement>('.intro')!
    const title = intro.querySelector('h1')!
    const emphasis = intro.querySelector('em')!
    const copy = intro.querySelector('p')!
    const actions = intro.querySelector<HTMLElement>('.intro-actions')!
    const care = stage.querySelector<HTMLElement>('.paths')!
    const panels = stage.querySelectorAll<HTMLElement>('.panels article')
    const shots = [...stage.querySelectorAll<HTMLImageElement>('.treatment-shot img')]
    const prints: (Float32Array | undefined)[] = []
    const sampled: string[] = []
    const model = stage.querySelector<HTMLElement>('.model')!
    const labels = stage.querySelectorAll<HTMLElement>('.specimen span')
    const progress = stage.querySelector<HTMLElement>('.scene-progress')!
    const narrow = matchMedia('(width <= 760px)')
    const tall = matchMedia('(max-width: 760px) and (max-aspect-ratio: 7/10)')
    // The timeline covers entry through exit. Convert that percentage to the
    // sticky interval, accounting for the difference between svh and the viewport.
    const Timeline = (
      window as Window & {
        ViewTimeline?: new (options: { subject: Element; inset: string }) => {
          currentTime: { value: number } | null
        }
      }
    ).ViewTimeline
    const timeline = Timeline && new Timeline({ subject: track, inset: '0px' })
    let last = -1,
      previousFrame = 0,
      viewport = 0,
      extent = 0,
      duration = 0
    let dirty = true
    const measure = () => {
      viewport = document.documentElement.clientHeight
      extent = track.offsetHeight
      duration = extent - stage.offsetHeight
      setStacked(media.matches)
      dirty = true
      camera.refresh?.()
    }
    let target = 0
    // Browsers without view timelines retain native scroll and the same damped camera.
    const fallback = () => {
      target = !duration || media.matches ? 0 : clamp(-track.getBoundingClientRect().top / duration) * 3
      camera.refresh?.()
    }
    camera.advance = (now, motion) => {
      if (media.matches || !duration) target = 0
      else if (timeline) {
        const percent = timeline.currentTime?.value
        if (percent != null) target = 3 * clamp((((extent + viewport) * percent) / 100 - viewport) / duration)
      }
      const p = media.matches ? 0 : motion ? followProgress(last, target, now - previousFrame) : target
      previousFrame = now
      const sampleAgain = !media.matches && (!!timeline || p !== target)
      if (!dirty && last === p) return sampleAgain
      dirty = false
      last = p
      const depart = ease((p - 0.025) / 0.42)
      // The first half of each chapter assembles the model. Its points then
      // settle onto the photographed figure before the exposure comes up.
      // The optical transition, text and camera all sample this same playhead.
      const beat = Math.min(2, Math.floor(p))
      const phase = p - beat
      camera.progress = beat + ease(phase / 0.59)
      const current = Math.max(1, Math.floor(p + 0.69))
      const offset = p - current
      const reveal = ease((offset + 0.47) / 0.4) * (1 - ease((offset - 0.06) / 0.23))
      const picture = ease((reveal - 0.6) / 0.39)
      camera.exposure = { progress: reveal, points: prints[current - 1] }
      model.style.opacity = String((0.35 + 0.65 * depart) * (1 - picture))
      shots.forEach((shot, i) => {
        shot.style.opacity = String(current === i + 1 ? picture : 0)
      })
      if (camera.depart !== depart) {
        camera.depart = depart
        art.style.opacity = String(1 - depart)
      }
      setIndex(p < 0.28 ? 0 : current)
      const exit = ease((p - 0.015) / 0.42)
      const shift = (node: HTMLElement, amount: number) => {
        node.style.translate = amount ? '0 ' + amount.toFixed(3) + 'svh' : ''
      }
      shift(intro, tall.matches ? 0 : -(narrow.matches ? 2 : 3) * exit)
      intro.style.opacity = String(1 - ease((p - 0.04) / 0.23))
      title.style.transform = `translateY(${-4 * exit}svh)`
      shift(emphasis, 1.5 * exit)
      // Tall phones use CSS translate to center the headline, copy and controls.
      copy.style.transform = `translateY(${-exit}svh)`
      actions.style.transform = tall.matches ? `translateY(${-2 * exit}svh)` : ''
      shift(care, media.matches ? 0 : (narrow.matches ? 2 : 6) * (1 - ease((p - 0.24) / 0.26)))
      care.style.opacity = media.matches ? '1' : String(ease((p - 0.25) / 0.17))
      progress.style.transform = `scaleX(${p / 3})`
      for (let i = 0; i < panels.length; i++) {
        const d = p - i - 1
        const move = media.matches ? 0 : ease((d - 0.1) / 0.23) - (1 - ease((d + 0.73) / 0.23))
        shift(panels[i], -3 * move)
        panels[i].style.setProperty('--story', String(ease((d + 0.31) / 0.16)))
        panels[i].style.opacity = media.matches
          ? '1'
          : String(ease((d + 0.69) / 0.13) * (1 - ease((d - 0.18) / 0.12)))
        labels[i].style.opacity = String(ease((d + 0.66) / 0.1) * (1 - ease((d + 0.46) / 0.14)))
        labels[i].style.transform = 'translateY(' + -18 * move + 'px)'
      }
      return sampleAgain
    }
    const sample = (shot: HTMLImageElement, i: number) => {
      if (media.matches || !shot.naturalWidth || sampled[i] === shot.currentSrc) return
      sampled[i] = shot.currentSrc
      prints[i] = samplePhotograph(shot, narrow.matches)
      dirty = true
      camera.refresh?.()
    }
    const prepare = () => shots.forEach(sample)
    shots.forEach((image) => image.addEventListener('load', prepare))
    media.addEventListener('change', prepare)
    prepare()
    function resize() {
      measure()
      if (!timeline) fallback()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(track)
    window.addEventListener('resize', resize)
    if (!timeline) window.addEventListener('scroll', fallback, { passive: true })
    media.addEventListener('change', resize)
    return () => {
      delete camera.advance
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', fallback)
      media.removeEventListener('change', resize)
      media.removeEventListener('change', prepare)
      shots.forEach((image) => image.removeEventListener('load', prepare))
      observer.disconnect()
    }
  }, [camera])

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
      <button className="skip motion-toggle" onClick={() => setPaused(!paused)}>
        {paused ? 'Resume background motion' : 'Pause background motion'}
      </button>
      <div className="stage" ref={frame} data-scene={index} data-paused={paused || undefined}>
        {children}
        <div className="treatment-shot" aria-hidden="true">
          {stills}
        </div>
        <div className="model">
          <Particles camera={camera} />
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
            <span>One focus: you.</span>
            <p>Choose where you are. Each path starts with a conversation and bloodwork.</p>
          </div>
          <div className="panels">
            {paths.map(({ name, intro, goal, links }, i) => (
              <article key={name} id={'care-' + (i + 1)} inert={!stacked && index !== i + 1}>
                {stacked && <div className="path-still">{stills[i]}</div>}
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
                  <span>{intro}</span>
                  <span>{goal}</span>
                </p>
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
              <span aria-hidden="true" className="scene-progress" />
              <ArrowDown size={18} />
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
