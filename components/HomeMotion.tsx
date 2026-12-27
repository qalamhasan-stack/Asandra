'use client'

import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, X } from 'lucide-react'
import Link from 'next/link'
import { createContext, useContext, useRef, type ReactNode } from 'react'
import { offices } from '@/app/request/consultation'
import { poster } from './sequence'

type Playback = { scene: number; stacked: boolean; go: (stop: number) => void }
export const Story = createContext<Playback | null>(null)

function Chapter({
  start,
  end = start,
  id,
  children,
}: {
  start: number
  end?: number
  id: string
  children: ReactNode
}) {
  const { scene, stacked } = useContext(Story)!
  return (
    <section className="scene practice" inert={!stacked && (scene < start || scene > end)} id={id}>
      {stacked && (
        <div className="path-still">
          <img alt="" loading="lazy" src={poster(start)} />
        </div>
      )}
      {children}
    </section>
  )
}

function Select({ start, count, label }: { start: number; count: number; label: string }) {
  const { scene, go, stacked } = useContext(Story)!
  if (stacked) return null
  const index = scene - start
  return (
    <div className="stills-nav">
      <button
        type="button"
        className="circle"
        aria-label={'Previous ' + label}
        onClick={() => go(start + ((index - 1 + count) % count))}
      >
        <ArrowLeft size={18} />
      </button>
      <span aria-live="polite">
        0{Math.max(1, Math.min(count, index + 1))} <span aria-hidden>/</span> <span className="sr">of</span> 0
        {count}
      </span>
      <button
        type="button"
        className="circle"
        aria-label={'Next ' + label}
        onClick={() => go(start + ((index + 1) % count))}
      >
        <ArrowRight size={18} />
      </button>
    </div>
  )
}

// Keep the full reading and film lists accessible without taking visitors
// away from their current frame. Native dialogs return focus on dismissal.
function Collection({ label, children }: { label: string; children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        className="pill collection-button"
        aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}
      >
        {label} <ArrowUpRight aria-hidden size={17} />
      </button>
      <dialog
        className="collection"
        ref={modal}
        aria-label={label}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        <div className="collection-body">
          <header>
            <span className="label">{label}</span>
            <button
              type="button"
              className="circle"
              aria-label="Close collection"
              onClick={() => modal.current?.close()}
            >
              <X size={22} />
            </button>
          </header>
          {children}
        </div>
      </dialog>
    </>
  )
}

type Content = {
  doctor: ReactNode
  mediaLabel: ReactNode
  appearances: ReactNode
  press: ReactNode
  stepIntro: ReactNode
  steps: ReactNode[]
  reviewLabel: ReactNode
  reviews: ReactNode[]
  reviewNote: ReactNode
  journal: ReactNode
  questions: ReactNode
  stories: ReactNode
  locationLabel: ReactNode
  locationTitle: string
  places: ReactNode[]
  hours: ReactNode
  invitation: ReactNode
}

export default function HomeMotion(content: Content) {
  const { scene, stacked } = useContext(Story)!
  return (
    <div className="page-index editorial" data-motion={!stacked || undefined}>
      <Chapter id="doctor" start={5}>
        {content.doctor}
      </Chapter>
      <Chapter id="media" start={6}>
        {content.mediaLabel}
        <h2>
          Dr. Asandra
          <br />
          <em>on air.</em>
        </h2>
        <p>Watch Dr. Asandra answer questions about hormones, aging and everyday health.</p>
        <Collection label="Watch interviews">
          {content.appearances}
          {content.press}
        </Collection>
      </Chapter>
      <Chapter id="how" start={7} end={12}>
        <div className="step-heading">{content.stepIntro}</div>
        <div className="steps-list">
          {content.steps.map((step, i) => (
            <div
              key={i}
              hidden={!stacked && scene !== i + 7}
              aria-current={scene === i + 7 ? 'step' : undefined}
            >
              {step}
            </div>
          ))}
        </div>
        <div className="practice-actions">
          <Select start={7} count={6} label="step" />
          <Link href="/how-it-works" className="pill" prefetch={false}>
            How it works <ArrowRight aria-hidden />
          </Link>
        </div>
      </Chapter>
      <Chapter id="words" start={13} end={15}>
        {content.reviewLabel}
        {content.reviews.map((quote, i) => (
          <div key={i} hidden={!stacked && scene !== i + 13}>
            {quote}
          </div>
        ))}
        <Select start={13} count={3} label="review" />
        {content.reviewNote}
      </Chapter>
      <Chapter id="journal" start={16}>
        {content.journal}
        <Collection label="Explore topics">
          <div className="questions">{content.questions}</div>
          {content.stories}
        </Collection>
      </Chapter>
      <Chapter id="locations" start={17} end={19}>
        {content.locationLabel}
        <h2 className="sr">{content.locationTitle}</h2>
        {content.places.map((details, i) => {
          const office = offices[i]
          return (
            <div className="place" key={i} hidden={!stacked && scene !== i + 17}>
              {stacked && i > 0 && (
                <div className="path-still">
                  <img alt="" loading="lazy" src={poster(17 + i)} />
                </div>
              )}
              {details}
              {office && (
                <a
                  className="office-map"
                  href={
                    'https://www.google.com/maps/search/?api=1&query=' +
                    encodeURIComponent(office.street + ', ' + office.city)
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={office.name + ' office on Google Maps (opens in a new tab)'}
                >
                  <MapPin size={16} aria-hidden />
                  Directions
                </a>
              )}
            </div>
          )
        })}
        {content.hours}
        <div className="practice-actions">
          <Select start={17} count={3} label="location" />
          <Link href="/request" className="pill" prefetch={false}>
            Book a visit <ArrowRight aria-hidden />
          </Link>
        </div>
      </Chapter>
      <Chapter id="consultation" start={20}>
        {content.invitation}
      </Chapter>
    </div>
  )
}
