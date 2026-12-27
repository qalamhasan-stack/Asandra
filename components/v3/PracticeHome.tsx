import Link from 'next/link'
import { ArrowUpRight, ArrowDown, ArrowRight } from 'lucide-react'
import { Photo, mediaURL } from '@/components/Media'
import { press, pages } from '@/components/Editorial'
import Film from './Film'
import Testimonials from './Testimonials'

const paths = [
  ['women', 'Women’s health', 'Perimenopause, menopause and hormone therapy'],
  ['men', 'Men’s health', 'Low testosterone, energy and sexual health'],
  ['longevity', 'Longevity', 'Advanced testing, metabolic health and peptides'],
]
const interviews = [
  'Health Uncensored with Dr. Drew',
  'NewsNation',
  'The Doctors',
  'Daily Mail TV',
  'LA Times Studios',
]
const articles = [
  ['journal-hrt-safety', 'Is hormone therapy safe?'],
  ['journal-forms', 'Patch, gel, pill, injection or pellet?'],
  ['journal-perimenopause', 'What does perimenopause feel like?'],
]

// Read the quotes and attributions together from the original editorial catalog.
type Block = (typeof pages.index.sections)[number]['body'][number]
const children = (block: Block) => (typeof block === 'string' ? [] : (block.children ?? []))
const reviews = children(pages.index.sections.find((s) => s.kind === 'words')!.body[1]).map((figure) => {
  const [quote, author] = children(figure)
  return { quote: children(quote).join(''), author: children(author).join('') }
})

export default function PracticeHome() {
  return (
    <main id="main" className="physician-home">
      <section className="practice-hero" aria-labelledby="physician-name">
        <div className="practice-opening">
          <span className="practice-label">
            Beverly Hills <span>·</span> Newport Beach
          </span>
          <h1 id="physician-name">
            Christopher
            <br />
            Asandra, MD
          </h1>
          <p>
            Hormone and longevity medicine
            <br />
            for women and men.
          </p>
          <div className="practice-links-row">
            <a className="practice-cta" href="#treatments">
              Explore treatments <ArrowDown size={17} aria-hidden />
            </a>
            <Link className="practice-link" href="/dr-asandra" prefetch={false}>
              Meet Dr. Asandra <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
        <div className="practice-portrait">
          <Photo
            src="/art/bio.webp"
            sizes="(max-width:760px) 100vw, 50vw"
            alt="Dr. Christopher Asandra seated in a sunlit office"
            loading="eager"
            fetchPriority="high"
          />
          <Film src={mediaURL('/assets/video/film.mp4')} />
        </div>
      </section>
      <nav aria-label="Television appearances" className="practice-press">
        <span className="practice-label">As seen in</span>
        {press.map(([file, slug, width, height], i) => (
          <Link prefetch={false} href={'/video-' + slug} key={slug}>
            <img src={mediaURL('/assets/logos/' + file)} width={width} height={height} alt={interviews[i]} />
          </Link>
        ))}
      </nav>
      <section id="treatments" className="practice-care" aria-labelledby="care-heading">
        <div className="practice-heading">
          <h2 id="care-heading">Areas of care</h2>
          <Link className="practice-link" href="/how-it-works" prefetch={false}>
            How it works <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
        <div className="care-portraits">
          {paths.map(([slug, name, detail]) => (
            <Link key={slug} href={'/' + slug} prefetch={false}>
              <div>
                <Photo src={'/art/' + slug + '.webp'} alt="" sizes="(max-width:700px) 90vw, 29vw" />
              </div>
              <h3>
                {name} <ArrowUpRight aria-hidden />
              </h3>
              <p>{detail}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="practice-about" aria-labelledby="about-heading">
        <Photo
          src="/photos/portrait.jpg"
          sizes="(max-width:760px) 100vw, 45vw"
          alt="Dr. Asandra at his Newport Beach practice"
        />
        <div>
          <span className="practice-label">Dr. Christopher Asandra</span>
          <h2 id="about-heading">A closer look at how you feel.</h2>
          <p>
            Changes in sleep, energy or sex drive can be hard to put into words. Your first visit starts with
            what you’ve noticed and what you’d like to change.
          </p>
          <p>
            Dr. Asandra and his team review your symptoms, medical history and bloodwork together before
            discussing treatment options with you.
          </p>
          <Link href="/approach" className="practice-link" prefetch={false}>
            Our approach <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
      <Testimonials reviews={reviews} />
      <section className="practice-journal" aria-labelledby="notes-title">
        <div>
          <h2 id="notes-title">The Journal</h2>
          <Link className="practice-link" prefetch={false} href="/journal">
            View all articles <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
        <div>
          {articles.map(([slug, title]) => (
            <Link key={slug} prefetch={false} href={'/' + slug}>
              {title} <ArrowRight size={22} aria-hidden />
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
