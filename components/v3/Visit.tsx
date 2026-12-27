import Link from 'next/link'
import { ArrowUpRight, Clock3, Phone } from 'lucide-react'
import { offices } from '@/app/request/consultation'
import { Photo } from '@/components/Media'

export default function Visit({ booking = false }: { booking?: boolean }) {
  const id = booking ? 'booking-title' : 'office-title'
  return (
    <section className="practice-visit" aria-labelledby={id}>
      <div>
        <span className="practice-label">{booking ? 'Consultations' : 'Visit the practice'}</span>
        {booking ? (
          <>
            <h1 id={id}>Call to book a visit.</h1>
            <p>Choose an office and call Andy or Joe, our patient coordinators, to arrange a consultation.</p>
          </>
        ) : (
          <h2 id={id}>Start with a consultation.</h2>
        )}
        <div className="practice-addresses">
          {offices.map(({ name, href, phone, street, city }, i) => (
            <div key={name}>
              <h3>
                <Link prefetch={false} href={'/locations#section-' + (i + 2)}>
                  {name} <ArrowUpRight size={16} aria-hidden />
                </Link>
              </h3>
              <p>
                {street}
                <br />
                {city}
              </p>
              <a href={href} aria-label={'Call ' + name + ' ' + phone}>
                {booking && <Phone aria-hidden size={15} />}
                {phone}
              </a>
            </div>
          ))}
        </div>
        {booking && (
          <p className="hours">
            <Clock3 aria-hidden size={16} />
            Monday to Friday, 8 a.m. to 5 p.m.
          </p>
        )}
        <p>Virtual visits are available in California and New York.</p>
        {booking ? (
          <Link className="practice-cta" href="/how-it-works" prefetch={false}>
            How it works <ArrowUpRight size={17} aria-hidden />
          </Link>
        ) : (
          <Link href="/request" className="practice-cta" prefetch={false}>
            Request a consultation <ArrowUpRight size={17} aria-hidden />
          </Link>
        )}
      </div>
      <Photo
        src="/banners/recep2.webp"
        sizes="(max-width:980px) 100vw, 80vw"
        alt="The reception area at AsandraMD in Newport Beach"
      />
    </section>
  )
}
