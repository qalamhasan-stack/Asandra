'use client'

import { ArrowRight, Search, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './JournalSearch.module.css'

type Entry = (typeof import('../content/search.json'))[number]
const topics = ['All', 'Women', 'Men', 'Longevity', 'Safety']
const oftenAsked = [
  ['Is hormone therapy safe for me?', '/journal-hrt-safety'],
  ['My labs are normal. Why don’t I feel normal?', '/longevity-diagnostics#faq-2'],
  ['Am I too old to start?', '/women-menopause#faq-2'],
]
const pageSize = 5

// Keep patient questions in the browser. The index contains page and FAQ titles
// and distinct keywords extracted from the corresponding text.
function words(text: string): string[] {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/['’]/g, '')
      .replace(/\bwomens\b/g, 'women')
      .replace(/\bmens\b/g, 'men')
      .replace(/\bsafety\b/g, 'safe')
      .replace(/\bglp1\b/g, 'glp 1')
      .match(/[a-z0-9]+/g) ?? []
  )
}

const stopWords = new Set(
  'am an and are as at be but by can do does for from had has have how i if im in is it me my of on or should the to we what when where which who why will with would you your'.split(
    ' ',
  ),
)

function search(index: Entry[], query: string, topic: string) {
  const tokens = words(query)
  const phrase = tokens.join(' ')
  const terms = [...new Set(tokens.filter((word) => !stopWords.has(word)))]
  const candidates = topic === 'All' ? index : index.filter((item) => item.topics.includes(topic))
  if (!query.trim()) return candidates
  if (!tokens.length) return []

  const suggestion = oftenAsked.find(
    ([question]) => phrase.length >= 10 && words(question).join(' ').includes(phrase),
  )
  return candidates
    .map((item) => {
      if (item.href === suggestion?.[1]) return { item, score: 1200 }
      const title = words(item.title)
      const heading = title.join(' ')
      const context = words(item.context + ' ' + item.href.split('#')[0])
      const body = item.keywords.split(' ')
      let score = heading === phrase ? 1000 : heading.includes(phrase) ? 60 : 0
      // Whole words in a question take priority over partial matches in an answer.
      for (const term of terms) {
        const matches = (word: string) =>
          word === term || (term.length > 2 && term !== 'men' && word.startsWith(term))
        if (title.includes(term)) score += 20
        else if (title.some(matches)) score += 12
        else if (context.some(matches)) score += 5
        else if (body.some(matches)) score += 1
        else return { item, score: 0 }
      }
      return { item, score }
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.item)
}

export default function JournalSearch() {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('All')
  const [limit, setLimit] = useState(pageSize)
  const [browse, setBrowse] = useState(false)
  const [index, setIndex] = useState<Entry[]>()
  const [failed, setFailed] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const active = browse || topic !== 'All' || Boolean(query.trim())

  useEffect(() => {
    if (active && !index && !failed) {
      import('../content/search.json').then((data) => setIndex(data.default)).catch(() => setFailed(true))
    }
  }, [active, index, failed])

  const matches = useMemo(
    () => (index && active ? search(index, query, topic) : []),
    [index, active, query, topic],
  )

  function reset() {
    setQuery('')
    setTopic('All')
    setBrowse(false)
    setLimit(pageSize)
    input.current?.focus()
  }

  return (
    <section className={styles.journal} aria-labelledby="journal-heading">
      <div className={styles.intro}>
        <p>From the research and from Dr. Asandra. Every medical page is reviewed by him, with the date.</p>

        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            setBrowse(!query.trim())
            setLimit(pageSize)
            requestAnimationFrame(() => results.current?.focus())
          }}
        >
          <div className={styles.search}>
            <label htmlFor="jq" className="sr">
              Ask a question
            </label>
            <input
              type="search"
              id="jq"
              ref={input}
              value={query}
              placeholder="Ask a question"
              autoComplete="off"
              maxLength={160}
              onChange={(event) => {
                setQuery(event.target.value)
                setBrowse(false)
                setLimit(pageSize)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.preventDefault()
                  reset()
                }
              }}
            />
            {query && (
              <button
                data-icon-button=""
                type="button"
                aria-label="Clear question"
                onClick={() => {
                  setQuery('')
                  setLimit(pageSize)
                  input.current?.focus()
                }}
              >
                <X size={18} />
              </button>
            )}
            <button className={styles.submit} data-icon-button="" type="submit" aria-label="Search">
              <Search size={20} aria-hidden />
            </button>
          </div>
          <fieldset className={styles.topics}>
            <legend className="sr">Topics</legend>
            {topics.map((name) => (
              <label key={name}>
                <input
                  type="radio"
                  className="sr"
                  name="topic"
                  value={name}
                  checked={topic === name}
                  onClick={() => {
                    if (name === 'All' && !query.trim()) setBrowse(true)
                  }}
                  onChange={() => {
                    setTopic(name)
                    setBrowse(name === 'All' && !query.trim())
                    setLimit(pageSize)
                  }}
                />
                <span>{name}</span>
              </label>
            ))}
          </fieldset>
        </form>
      </div>
      <div className={styles.often}>
        <span>Often asked</span>
        {oftenAsked.map(([question, href]) => (
          <Link prefetch={false} href={href} key={href}>
            {question}
            <ArrowRight size={15} aria-hidden />
          </Link>
        ))}
      </div>
      <div
        className={styles.results}
        hidden={!active}
        ref={results}
        tabIndex={-1}
        aria-label="Search results"
        role="region"
      >
        <div className={styles.status}>
          <span role="status">
            {failed
              ? 'Search unavailable'
              : !index
                ? 'Searching…'
                : matches.length
                  ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`
                  : 'No matches'}
          </span>
          <button type="button" onClick={reset}>
            Clear all <X size={15} aria-hidden />
          </button>
        </div>
        {failed && (
          <button type="button" className="text-link" onClick={() => setFailed(false)}>
            Try again
          </button>
        )}
        {index && !matches.length && <p>No answer for that yet. Try a symptom, a treatment or a question.</p>}
        <ul>
          {matches.slice(0, limit).map(({ title, href, context }) => (
            <li key={href}>
              <Link href={href} prefetch={false}>
                <span>{context}</span>
                <span>{title}</span>
              </Link>
            </li>
          ))}
        </ul>
        {matches.length > limit && (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setLimit(limit + pageSize)
              requestAnimationFrame(() =>
                results.current?.querySelectorAll<HTMLAnchorElement>('li a')[limit]?.focus(),
              )
            }}
          >
            Show more <ArrowRight size={18} aria-hidden />
          </button>
        )}
      </div>
    </section>
  )
}
