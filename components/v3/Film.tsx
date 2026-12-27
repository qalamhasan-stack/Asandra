'use client'
import { Pause, Play, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const tall = '(max-aspect-ratio: 9/10)'
const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
type Props = { src: string; landscape: string; portrait: string; still: string; tallStill: string }

// Give a new installation a short head start during the brand reveal. A
// blocked or slow cache never prevents ordinary progressive MP4 playback.
async function prepareCache() {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
  const service = navigator.serviceWorker
  const register = service.register(base + '/hero-cache.js', { scope: base + '/', updateViaCache: 'none' })
  if (service.controller) {
    void register.catch(() => {})
    return
  }
  await register
  await service.ready
  if (!service.controller)
    await new Promise((resolve) => service.addEventListener('controllerchange', resolve, { once: true }))
}

export default function Film({ src, landscape, portrait, still, tallStill }: Props) {
  const modal = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLVideoElement>(null)
  const reel = useRef<HTMLVideoElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const toggle = useRef<() => void>(() => {})
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = reel.current!
    const hero = video.closest('section')!
    const orientation = matchMedia(tall)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const dataSaver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    let choice: boolean | undefined
    let visible = false
    let active = true
    let ready = false
    let starting = false
    let resume = 0
    const select = () => (orientation.matches ? portrait : landscape)
    const play = () => {
      video.muted = true
      if (video.getAttribute('src') !== select()) {
        resume = video.currentTime
        video.removeAttribute('data-ready')
        video.src = select()
      }
      video.play().catch((err) => {
        if (active && err.name !== 'AbortError') setPlaying(false)
      })
    }
    const sync = () => {
      if (!active) return
      const enabled = choice ?? (!motion.matches && !dataSaver)
      if (!visible || !enabled || document.hidden || document.querySelector('dialog[open]')) {
        video.pause()
        return
      }
      if (ready || choice === true) {
        play()
      } else if (!starting) {
        starting = true
        Promise.race([
          prepareCache().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 500)),
        ]).then(() => {
          ready = true
          sync()
        })
      }
    }
    toggle.current = () => {
      choice = video.paused
      sync()
    }
    const restoreTime = () => {
      if (resume > 0 && resume < video.duration) video.currentTime = resume
      resume = 0
    }
    const preference = () => {
      choice = undefined
      sync()
    }
    const header = () => hero.toggleAttribute('data-scrolled', scrollY > 36)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    const dialogs = new MutationObserver(sync)
    document
      .querySelectorAll('#practice-menu,.practice-film')
      .forEach((dialog) => dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'] }))
    observer.observe(hero)
    header()
    window.addEventListener('scroll', header, { passive: true })
    video.addEventListener('loadedmetadata', restoreTime)
    document.addEventListener('visibilitychange', sync)
    orientation.addEventListener('change', sync)
    motion.addEventListener('change', preference)
    return () => {
      active = false
      observer.disconnect()
      dialogs.disconnect()
      window.removeEventListener('scroll', header)
      video.removeEventListener('loadedmetadata', restoreTime)
      document.removeEventListener('visibilitychange', sync)
      orientation.removeEventListener('change', sync)
      motion.removeEventListener('change', preference)
      video.pause()
    }
  }, [landscape, portrait])

  function playFilm() {
    reel.current?.pause()
    modal.current?.showModal()
    player.current?.play().catch(() => player.current?.focus())
  }
  return (
    <>
      <div className="practice-portrait" aria-hidden="true">
        <picture>
          <source media={tall} srcSet={tallStill} />
          <img src={still} alt="" width="1920" height="1080" fetchPriority="high" loading="eager" />
        </picture>
        <video
          ref={reel}
          className="hero-video"
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          tabIndex={-1}
          onPlaying={(e) => {
            e.currentTarget.dataset.ready = ''
            setPlaying(true)
          }}
          onPause={() => setPlaying(false)}
          onError={(e) => {
            e.currentTarget.removeAttribute('data-ready')
            setPlaying(false)
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget
            if (progress.current && v.duration) {
              progress.current.style.transitionDuration = v.currentTime < 0.3 ? '0s' : '.26s'
              progress.current.style.transform = 'scaleX(' + v.currentTime / v.duration + ')'
            }
          }}
        />
      </div>
      <div className="film-controls">
        <button className="practice-play" type="button" aria-haspopup="dialog" onClick={playFilm}>
          <Play size={14} fill="currentColor" aria-hidden /> Watch the film <span>03:12</span>
        </button>
        <div className="film-clock" aria-hidden="true">
          <span ref={progress} />
        </div>
        <button
          type="button"
          className="film-toggle"
          aria-label={playing ? 'Pause background video' : 'Play background video'}
          onClick={() => toggle.current()}
        >
          {playing ? (
            <Pause size={17} strokeWidth={1.4} fill="currentColor" aria-hidden />
          ) : (
            <Play size={16} fill="currentColor" aria-hidden />
          )}
        </button>
      </div>
      <dialog
        ref={modal}
        className="practice-film"
        aria-label="Dr. Asandra’s practice film"
        onClose={() => player.current?.pause()}
        onClick={(event) => {
          if (event.target === modal.current) modal.current.close()
        }}
      >
        <button type="button" aria-label="Close film" onClick={() => modal.current?.close()}>
          <X size={24} aria-hidden />
        </button>
        <video
          ref={player}
          src={src}
          preload="none"
          controls
          playsInline
          aria-label="Dr. Asandra’s practice film"
        />
      </dialog>
    </>
  )
}
