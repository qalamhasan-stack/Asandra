'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Play, X } from 'lucide-react'

type Props = {
  src: string
  label: string
  story: boolean
  children: ReactNode
}

export default function VideoPlayer({ src, label, story, children }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [started, setStarted] = useState(false)

  function play() {
    const player = video.current!
    if (story) dialog.current?.showModal()
    else setStarted(true)
    // Start inside the actual user gesture, including on iOS.
    player.play().catch(() => {
      // Native playback controls remain available if autoplay is blocked.
    })
    requestAnimationFrame(() => player.focus({ preventScroll: true }))
  }

  const recording = <video ref={video} src={src} aria-label={label} controls playsInline preload="none" />

  return (
    <div className="recording-player">
      {!started && (
        <a
          className="recording-cover image-crop"
          href={src}
          aria-label={'Play ' + label}
          aria-haspopup={story ? 'dialog' : undefined}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            play()
          }}
        >
          {children}
          <span className="play-mark">
            <Play fill="currentColor" aria-hidden size={17} />
          </span>
        </a>
      )}
      {story ? (
        <dialog
          ref={dialog}
          className="story-player"
          aria-label={label}
          onClick={(event) => {
            if (event.target === dialog.current) dialog.current.close()
          }}
          onClose={() => video.current?.pause()}
        >
          <button
            type="button"
            aria-label="Close video"
            className="circle"
            onClick={() => dialog.current?.close()}
          >
            <X size={22} />
          </button>
          {recording}
        </dialog>
      ) : (
        <div hidden={!started}>{recording}</div>
      )}
    </div>
  )
}
