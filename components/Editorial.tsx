import { createElement, Fragment, type ReactNode } from 'react'
import Link from 'next/link'
import { MapPin, Play } from 'lucide-react'
import { offices } from '@/app/request/consultation'
import JournalSearch from './JournalSearch'
import { Photo, mediaURL } from './Media'
import VideoPlayer from './VideoPlayer'
import Contents from './Contents'
import { ReviewReel } from './HomeMotion'
import content from '@/content/pages.json'
import './editorial.css'

type Block = string | { tag: string; attrs?: Record<string, string>; children?: Block[] }
type Page = {
  title: string
  toc: { id: string; text: string }[]
  sections: { kind: string; body: Block[] }[]
}
export const pages = content as unknown as Record<string, Page>

function childrenOf(block: Block): Block[] {
  return typeof block === 'string' ? [] : block.children || []
}

const photoSizes = {
  card: '(max-width:760px) 88vw, (max-width:1040px) 44vw, min(43vw, 720px)',
  profile: '(max-width:760px) 88vw, min(42vw, 760px)',
  featureRow: '(max-width:760px) min(76vw, 340px), min(27.2vw, 480px)',
  banner: '100vw',
  lead: '100vw',
}
type PhotoLayout = keyof typeof photoSizes

const stepShots = ['drsq', 'f214', 'f260', 'f252', 'f150', 'f222']
const homeOrder = ['doctor', 'featured', 'how', 'words', 'journal', 'locations']

function blocks(list: Block[], layout: PhotoLayout = 'card'): ReactNode {
  return list.map((node, key) => {
    if (typeof node === 'string') {
      const parts = node.split(/(\(\d{3}\) \d{3}-\d{4})/)
      return parts.length === 1
        ? node
        : parts.map((text, i) =>
            i % 2 ? (
              <a key={i} href={'tel:+1' + text.replace(/\D/g, '')}>
                {text}
              </a>
            ) : (
              text
            ),
          )
    }
    const { tag, attrs = {}, children = [] } = node
    if (tag === 'img') {
      const eager = layout === 'lead'
      const photo = (
        <Photo
          key={key}
          {...attrs}
          src={attrs.src}
          alt={attrs.alt}
          sizes={photoSizes[layout]}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
        />
      )
      if (eager) return photo
      const time = attrs['data-vlen']
      return (
        <div key={key} className="image-crop">
          {photo}
          {time && (
            <span className="duration">
              <Play size={11} fill="currentColor" />
              {time}
            </span>
          )}
        </div>
      )
    }
    if (tag === 'br') return <br key={key} />
    if (tag === 'video') {
      const story = attrs.className === 'pvid'
      return (
        <VideoPlayer key={key} src={mediaURL(attrs.src)} label={attrs['aria-label']} story={story}>
          <Photo
            src={attrs.poster}
            alt=""
            sizes={
              story
                ? '(max-width:760px) 88vw, (max-width:1040px) 44vw, min(28vw, 480px)'
                : 'min(88vw, 1130px)'
            }
            loading={story ? 'lazy' : 'eager'}
          />
        </VideoPlayer>
      )
    }
    if (tag === 'a') {
      if (attrs.href.startsWith('https:'))
        return (
          <a key={key} {...attrs} target="_blank" rel="noopener noreferrer">
            {blocks(children, layout)}
          </a>
        )
      return (
        <Link key={key} {...attrs} href={attrs.href} prefetch={false}>
          {blocks(children, layout)}
        </Link>
      )
    }
    if (tag === 'figure' && JSON.stringify(children).includes('chosen from the review bank')) {
      return (
        <details key={key} className="draft">
          <summary>Review pending</summary>
          {blocks(children)}
        </details>
      )
    }
    const classes = attrs.className?.split(' ')
    const childLayout = classes?.includes('feature-row')
      ? 'featureRow'
      : classes?.includes('features')
        ? 'card'
        : layout
    return createElement(tag, { key, ...attrs }, blocks(children, childLayout))
  })
}

const press = [
  ['health-uncensored-with-dr-drew.png', 'drdrew', 626, 317],
  ['newsnation.svg', 'newsnation', 1500, 269],
  ['the-doctors.png', 'thedoctors', 320, 93],
  ['daily-mail-tv.svg', 'dailymail', 1000, 158],
  ['la-times-studios.svg', 'livingwell', 893, 112],
] as const
function Featured({ body }: { body: Block[] }) {
  return (
    <section className="featured" id="featured" aria-labelledby="press-label">
      <div className="press-row">
        <div id="press-label">{blocks(body.slice(0, 1))}</div>
        <div className="press-logos">
          <div className="press-track">
            {/* A wide viewport shows slightly more than one complete set. */}
            {[0, 1, 2].map((copy) => (
              <div className="press-set" key={copy} aria-hidden={copy > 0 || undefined}>
                {press.map(([img, slug, width, height], i) => (
                  <Link key={slug} href={'/video-' + slug} prefetch={false} tabIndex={copy ? -1 : undefined}>
                    <img
                      loading="lazy"
                      width={width}
                      height={height}
                      src={mediaURL('/assets/logos/' + img)}
                      alt={copy ? '' : childrenOf(body[i + 1]).join('')}
                    />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function LocationsIntro({ intro }: { intro: Block }) {
  const [label, title] = childrenOf(intro)
  const locations = childrenOf(title).join('').split(', ')
  return (
    <div className="places-intro">
      <div className="places-row">
        {blocks([label])}
        <h2>
          {locations.map((part, i) => {
            const office = offices.find(({ name }) => name === part)
            return (
              <Fragment key={part}>
                {i > 0 && ', '}
                {office ? (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.street + ', ' + office.city)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${office.name} office on Google Maps (opens in a new tab)`}
                  >
                    <MapPin aria-hidden="true" />
                    {part}
                  </a>
                ) : (
                  part
                )}
              </Fragment>
            )
          })}
        </h2>
      </div>
    </div>
  )
}

function PageIntro({ chapter, body }: { chapter: boolean; body: Block[] }) {
  const intro = chapter ? childrenOf(body[0]) : body
  const heading = intro.findIndex((node) => typeof node !== 'string' && node.tag === 'h1')
  const title = childrenOf(intro[heading]).map((part) =>
    typeof part !== 'string' && part.tag === 'br' ? ' ' : part,
  )
  const text = title.map((part) => (typeof part === 'string' ? part : childrenOf(part).join(''))).join('')
  const details = intro.slice(heading + 1).filter((node) => typeof node === 'string' || node.tag !== 'img')
  const images = chapter
    ? body.slice(1)
    : body.filter((node) => typeof node !== 'string' && node.tag === 'img')
  const summary = details.length > 0 && <div className="page-summary">{blocks(details)}</div>
  return (
    <>
      <header
        className="page-heading"
        id={chapter ? 'chapter' : undefined}
        data-long={text.length > 36 || undefined}
      >
        <div className="page-context">{blocks(intro.slice(0, heading))}</div>
        <h1>{blocks(title)}</h1>
      </header>
      {chapter && summary}
      {images.length > 0 && <div className="page-photo">{blocks(images, 'lead')}</div>}
      {!chapter && summary}
    </>
  )
}

export default function Editorial({ slug }: { slug: string }) {
  const { sections, toc } = pages[slug]
  // Keep reading and keyboard order in sync without reordering the source content.
  const ordered =
    slug === 'index'
      ? [...sections].sort((a, b) => homeOrder.indexOf(a.kind) - homeOrder.indexOf(b.kind))
      : sections
  return (
    <div className={'editorial page-' + slug}>
      {ordered.map(({ kind, body }) => {
        if (slug === 'index' && kind === 'doctor') {
          const [portrait, profile] = childrenOf(body[0])
          const [label, heading, ...about] = childrenOf(profile)
          return (
            <section className="section section-doctor" id={kind} key={kind}>
              <header className="physician">
                {blocks([label, heading, ...childrenOf(portrait), ...about], 'profile')}
              </header>
              {blocks(body.slice(1))}
            </section>
          )
        }
        if (slug === 'index' && kind === 'words')
          return (
            <ReviewReel key={kind} label={blocks(body.slice(0, 1))} note={blocks(body.slice(-1))}>
              {blocks(childrenOf(body[1]))}
            </ReviewReel>
          )
        if (slug === 'index' && kind === 'how')
          return (
            <section className="section section-how" id={kind} key={kind}>
              <div className="steps-stage">
                <div className="steps-intro">
                  {blocks(body.slice(0, 1))}
                  <div className="step-reel" aria-hidden="true">
                    <div className="step-photos">
                      {stepShots.map((shot) => (
                        <Photo
                          key={shot}
                          src={`/banners/${shot}.webp`}
                          sizes="(max-width: 760px) 34vw, min(36vw, 650px)"
                          alt=""
                        />
                      ))}
                    </div>
                    <div className="step-count">01 / 06</div>
                  </div>
                  <Link href="/how-it-works" className="text-link" prefetch={false}>
                    How it works
                  </Link>
                </div>
                <div className="steps-list">{blocks(childrenOf(body[1]))}</div>
              </div>
            </section>
          )
        if (slug === 'index' && kind === 'locations') {
          const places = childrenOf(body[1]).map(childrenOf)
          return (
            <section className="section section-locations" id={kind} key={kind}>
              <LocationsIntro intro={body[0]} />
              <div className="places-stage">
                <div className="places-art" aria-hidden="true">
                  {blocks(
                    places.map((place) => place[0]),
                    'banner',
                  )}
                </div>
                <div className="places-list">
                  {places.map((place, i) => (
                    <div className="place" key={i}>
                      {blocks(place.slice(1))}
                    </div>
                  ))}
                  {blocks(body.slice(2))}
                </div>
              </div>
            </section>
          )
        }
        if (kind === 'featured') return <Featured key={kind} body={body} />
        if (kind === 'search')
          return (
            <Fragment key={kind}>
              <header className="page-heading">
                <div className="label">The Journal</div>
                <h1 id="journal-heading">
                  Straight answers, <em>in plain words.</em>
                </h1>
              </header>
              <JournalSearch />
            </Fragment>
          )
        if (kind === 'heading' || kind === 'chapter')
          return <PageIntro key={kind} chapter={kind === 'chapter'} body={body} />
        if (kind === 'prose')
          return (
            <div className="reading" key={kind}>
              <Contents items={toc} />
              <article className="prose">{blocks(body)}</article>
            </div>
          )
        const layout = ['doctor', 'byline', 'start', 'panorama'].includes(kind) ? 'banner' : 'card'
        return (
          <section key={kind} className={'section section-' + kind} id={kind}>
            {blocks(body, layout)}
            {kind === 'how' && (
              <Link prefetch={false} className="text-link" href="/how-it-works">
                How it works
              </Link>
            )}
            {kind === 'videos' && (
              <Link prefetch={false} className="text-link" href="/videos">
                Videos and talks
              </Link>
            )}
          </section>
        )
      })}
    </div>
  )
}
