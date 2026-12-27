'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'

export default function Testimonials({ reviews }: { reviews: { quote: string; author: string }[] }) {
  const [position, setPosition] = useState(0)
  function step(delta: number) {
    setPosition((i) => (i + delta + reviews.length) % reviews.length)
  }
  return (
    <section className="practice-reviews" aria-label="Patient reviews" aria-roledescription="carousel">
      <h2 className="practice-label">In their words</h2>
      <div aria-live="polite" aria-atomic>
        {reviews.map(({ quote, author }, i) => (
          <figure key={author} aria-hidden={position !== i}>
            <blockquote>{quote}</blockquote>
            <figcaption>{author}</figcaption>
          </figure>
        ))}
      </div>
      <div className="review-controls">
        <button type="button" aria-label="Previous review" onClick={() => step(-1)}>
          <ArrowLeft size={20} aria-hidden />
        </button>
        <span>
          {String(position + 1).padStart(2, '0')} / {String(reviews.length).padStart(2, '0')}
        </span>
        <button type="button" aria-label="Next review" onClick={() => step(1)}>
          <ArrowRight size={20} aria-hidden />
        </button>
      </div>
      <p>Google reviews, quoted as written. Individual results vary.</p>
    </section>
  )
}
