import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import localFont from 'next/font/local'
import { mediaURL, Photo } from '@/components/Media'
import Link from 'next/link'
import { ArrowUp, Phone } from 'lucide-react'
import Header from '@/components/Header'
import ButtonMotion from '@/components/ButtonMotion'
import { chapters } from '@/components/navigation'
import './globals.css'
import './buttons.css'

const inter = localFont({
  src: '../media/brand/inter.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
  fallback: ['Arial', 'sans-serif'],
})
const logo = mediaURL('/brand/logo-white.svg')
const theme = { '--gradient': 'url(' + mediaURL('/brand/gradient.jpg') + ')' } as CSSProperties

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: { default: 'Dr. Christopher Asandra | AsandraMD', template: '%s | AsandraMD' },
  description: 'Physician-led hormone and longevity medicine, led by Dr. Christopher Asandra.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable} style={theme}>
      <body id="top">
        <ButtonMotion />
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header
          logo={logo}
          darkLogo={mediaURL('/brand/logo-navy.svg')}
          previews={['portrait-center', 'women', 'men', 'longevity', 'conversation', 'bio'].map((name) => (
            <Photo key={name} src={`/banners/${name}.webp`} sizes="(max-width: 980px) 1px, 75vw" alt="" />
          ))}
        />
        {children}
        <section className="closing">
          <Photo
            src="/banners/conversation.webp"
            alt=""
            sizes="100vw"
            className="closing-photo"
            fetchPriority="low"
          />
          <span className="label">The next step</span>
          <h2>
            Start with a <em>conversation.</em>
          </h2>
          <p>Andy or Joe, our patient coordinators, will be in touch personally as soon as they can.</p>
          <Link prefetch={false} className="pill" href="/request">
            Request a consultation
          </Link>
          <div>
            Or call <a href="tel:+14245428881">(424) 542-8881</a> ·{' '}
            <a href="tel:+19492098317">(949) 209-8317</a>
          </div>
        </section>
        <footer>
          <div className="footer-head">
            <Link prefetch={false} href="/">
              <img width="220" height="30" src={logo} alt="AsandraMD" />
            </Link>
            <a href="tel:+14245428881">
              <Phone size={16} />
              Call
            </a>
            <a href="#top" className="circle" aria-label="Back to top">
              <ArrowUp size={20} />
            </a>
          </div>
          <nav aria-label="Footer">
            {chapters.map(([title, path, items]) => (
              <div key={path}>
                <Link prefetch={false} href={path}>
                  {title}
                </Link>
                {items.map(([label, to]) => (
                  <Link prefetch={false} key={to} href={to}>
                    {label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="footer-notes">
            <p>AsandraMD · Beverly Hills · Newport Beach · Virtual in California and New York</p>
            <p>Privacy and HIPAA notice · Terms · Accessibility · AI facts</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
