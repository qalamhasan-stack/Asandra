import type { Metadata } from 'next'
import { Photo } from '@/components/Media'
import Link from 'next/link'
import { Clock3, Phone } from 'lucide-react'
import { offices } from './consultation'
import Visit from '@/components/v3/Visit'
import ConsultationForm from './ConsultationForm'
import styles from './request.module.css'

export const metadata: Metadata = { title: 'Request a consultation' }

export default function RequestPage() {
  // GitHub Pages can't deliver requests. Give each location a direct call action.
  if (process.env.ASANDRA_VERSION !== '2' && process.env.NEXT_PUBLIC_STATIC_EXPORT === '1') {
    return (
      <main id="main" data-consultation>
        <Visit booking />
      </main>
    )
  }
  return (
    <main id="main" className={styles.page} data-consultation>
      <header className="page-heading">
        <div className="label">Request a consultation</div>
        <h1>
          Start with a <em>conversation.</em>
        </h1>
      </header>
      <div className={styles.columns}>
        <p className={styles.intro}>
          Tell us where you’d like to be seen and how to reach you. Andy or Joe, our patient coordinators,
          will be in touch personally as soon as they can.
        </p>
        <ConsultationForm />
        <aside className={styles.offices} aria-label="Clinic contact information">
          <Photo src="/banners/recep.webp" alt="" sizes="(max-width:930px) 88vw, 35vw" />
          <div className={styles.addresses}>
            {offices.map((office) => (
              <div key={office.name}>
                <h2>{office.name}</h2>
                <p>
                  {office.street}
                  <br /> {office.city}
                  <br />{' '}
                  <a href={office.href}>
                    <Phone size={14} aria-hidden="true" />
                    {office.phone}
                  </a>
                </p>
              </div>
            ))}
          </div>
          <p className={styles.hours}>
            <Clock3 size={16} aria-hidden="true" /> Monday to Friday, 8 a.m. to 5 p.m.
          </p>
          <p>
            Your care is led by Dr. Asandra's team, following his protocols and under his medical supervision.
          </p>
          <Link prefetch={false} className={styles.evidence} href="/journal#evidence">
            Still deciding? Read The Evidence
          </Link>
        </aside>
      </div>
    </main>
  )
}
