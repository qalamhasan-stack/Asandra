import Invitation from '@/components/Invitation'
import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import localFont from 'next/font/local'
import { mediaURL, Photo } from '@/components/Media'
import Link from 'next/link'
import { ArrowUp, Phone } from 'lucide-react'
import Header from '@/components/Header'
import Navigation from '@/components/v3/Navigation'
import Visit from '@/components/v3/Visit'
import ButtonMotion from '@/components/ButtonMotion'
import { chapters } from '@/components/navigation'
import './globals.css'
import './buttons.css'
import '@/components/v3/practice.css'

const inter = localFont({
  src: '../media/brand/inter.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
  fallback: ['Arial', 'sans-serif'],
})
const edition = process.env.ASANDRA_VERSION === '2' ? 2 : 3
const logo = mediaURL('/brand/logo-white.svg')
const theme = { '--gradient': 'url(' + mediaURL('/brand/gradient.jpg') + ')' } as CSSProperties

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: { default: 'Dr. Christopher Asandra | AsandraMD', template: '%s | AsandraMD' },
  description: 'Physician-led hormone and longevity medicine, led by Dr. Christopher Asandra.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-edition={edition}
      data-scroll-behavior="smooth"
      className={inter.variable}
      style={theme}
    >
      <body id="top">
        {edition === 2 && <ButtonMotion />}
        <a href="#main" className="skip">
          Skip to content
        </a>
        {edition === 3 ? (
          <Navigation logo={mediaURL('/brand/logo-navy.svg')} />
        ) : (
          <Header
            logo={logo}
            darkLogo={mediaURL('/brand/logo-navy.svg')}
            previews={['portrait-center', 'women', 'men', 'longevity', 'conversation', 'bio'].map((name) => (
              <Photo key={name} src={`/banners/${name}.webp`} sizes="(max-width: 980px) 1px, 75vw" alt="" />
            ))}
          />
        )}
        {children}
        {edition === 3 ? (
          <Visit />
        ) : (
          <section className="closing">
            <Photo
              src="/banners/conversation.webp"
              alt=""
              sizes="100vw"
              className="closing-photo"
              fetchPriority="low"
            />
            <Invitation />
          </section>
        )}
        <footer id="site-footer">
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
            {edition === 3 ? (
              <Link prefetch={false} href="/locations">
                Office hours and directions ↗
              </Link>
            ) : (
              <p>Privacy and HIPAA notice · Terms · Accessibility · AI facts</p>
            )}
          </div>
        </footer>
      </body>
    </html>
  )
}
