'use client'
import { Play, X } from 'lucide-react'
import { useRef } from 'react'

export default function Film({ src }: { src: string }) {
  const modal = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLVideoElement>(null)
  function play() {
    modal.current?.showModal()
    player.current?.play().catch(() => player.current?.focus())
  }
  return (
    <>
      <button className="practice-play" type="button" aria-haspopup="dialog" onClick={play}>
        <Play size={14} fill="currentColor" aria-hidden /> Watch the film <span>03:12</span>
      </button>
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
