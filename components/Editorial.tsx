import { createElement, Fragment, type ReactNode } from 'react'
import Link from 'next/link'
import { Play } from 'lucide-react'
import JournalSearch from './JournalSearch'
import { Photo, mediaURL } from './Media'
import VideoPlayer from './VideoPlayer'
import Contents from './Contents'
import HomeMotion from './HomeMotion'
import Invitation from './Invitation'
import content from '@/content/pages.json'
import descriptions from '@/content/v3-photo-alts.json'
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

const photoAlts: Record<string, string> = process.env.ASANDRA_VERSION === '2' ? {} : descriptions

const photoSizes = {
  card: '(max-width:760px) 88vw, (max-width:1040px) 44vw, min(43vw, 720px)',
  profile: '(max-width:760px) 88vw, min(42vw, 760px)',
  featureRow: '(max-width:760px) min(76vw, 340px), min(27.2vw, 480px)',
  banner: '100vw',
  lead: '100vw',
}
type PhotoLayout = keyof typeof photoSizes

function blocks(list: Block[], layout: PhotoLayout = 'card'): ReactNode[] {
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
          alt={attrs.alt ? (photoAlts[attrs.src] ?? attrs.alt) : ''}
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

export const press = [
  ['health-uncensored-with-dr-drew.png', 'drdrew', 626, 317],
  ['newsnation.svg', 'newsnation', 1500, 269],
  ['the-doctors.png', 'thedoctors', 320, 93],
  ['daily-mail-tv.svg', 'dailymail', 1000, 158],
  ['la-times-studios.svg', 'livingwell', 893, 112],
] as const
// Keep the full homepage copy server-rendered. Its chapters share one
// moving image, including when we reverse from the desk onto the coast.
function Practice() {
  const section = (kind: string) => pages.index.sections.find((s) => s.kind === kind)!.body
  const doctor = section('doctor')
  const [label, heading, about, stats, team, link] = childrenOf(childrenOf(doctor[0])[1])
  const media = childrenOf(doctor[1])
  const steps = section('how')
  const words = section('words')
  const journal = section('journal')
  const [intro, questions] = childrenOf(journal[0])
  const places = section('locations')
  const [locationLabel, locationTitle] = childrenOf(places[0])
  return (
    <HomeMotion
      doctor={blocks([label, heading, about, stats, team, link])}
      mediaLabel={blocks([media[0]])}
      appearances={blocks([media[1]])}
      press={
        <div id="featured">
          {blocks(section('featured').slice(0, 1))}
          <div className="press-set">
            {press.map(([image, slug, width, height], i) => (
              <Link key={slug} href={'/video-' + slug} prefetch={false}>
                <img
                  width={width}
                  height={height}
                  src={mediaURL('/assets/logos/' + image)}
                  alt={childrenOf(section('featured')[i + 1]).join('')}
                />
              </Link>
            ))}
          </div>
        </div>
      }
      stepIntro={blocks(childrenOf(steps[0]))}
      steps={childrenOf(steps[1]).map((row) => blocks(childrenOf(row)))}
      reviewLabel={blocks(childrenOf(words[0]))}
      reviews={blocks(childrenOf(words[1]))}
      reviewNote={blocks(words.slice(-1))}
      journal={blocks(childrenOf(intro))}
      questions={blocks(childrenOf(questions))}
      stories={blocks(journal.slice(1))}
      locationLabel={blocks([locationLabel])}
      locationTitle={childrenOf(locationTitle).join('')}
      places={childrenOf(places[1]).map((place) => blocks(childrenOf(place).slice(1)))}
      hours={blocks(places.slice(2))}
      invitation={<Invitation />}
    />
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
  if (slug === 'index') return <Practice />
  return (
    <div className={'editorial page-' + slug}>
      {sections.map(({ kind, body }) => {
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
