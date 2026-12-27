'use client'

import { ArrowUpRight, ChevronDown, Menu, Phone, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { chapters } from '@/components/navigation'
import { offices } from '@/app/request/consultation'

const links = [
  ['Dr. Asandra', '/dr-asandra'],
  ['Treatments', '/#treatments'],
  ['Patient stories', '/journal#stories'],
  ['Journal', '/journal'],
  ['Locations', '/locations'],
]
const care = chapters.slice(1, 4)

export default function Navigation({ logo }: { logo: string }) {
  const current = usePathname().replace(/\/$/, '') || '/'
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  function close() {
    setOpen(false)
    drawer.current?.close()
  }
  useEffect(() => {
    close()
  }, [current])
  useEffect(() => {
    if (!open) return
    function outside(event: Event) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  useEffect(() => {
    const compact = matchMedia('(max-width: 980px)')
    compact.addEventListener('change', close)
    return () => compact.removeEventListener('change', close)
  }, [])
  return (
    <header className="practice-nav topbar" ref={nav}>
      <Link
        href="/"
        aria-label="AsandraMD home"
        className="practice-brand"
        prefetch={false}
        onNavigate={close}
      >
        <img src={logo} alt="AsandraMD" width="172" height="23" />
      </Link>
      <nav className="practice-links" aria-label="Main navigation">
        {links.map(([title, href]) =>
          title === 'Treatments' ? (
            <div key={title} className="practice-dropdown">
              <button
                type="button"
                ref={trigger}
                aria-expanded={open}
                aria-controls="care-menu"
                onClick={() => setOpen(!open)}
              >
                {title} <ChevronDown size={14} aria-hidden />
              </button>
              <div hidden={!open} id="care-menu">
                {care.map(([label, path, items]) => (
                  <div key={path}>
                    <Link prefetch={false} href={path} onNavigate={close}>
                      {label === 'Longevity' ? 'Longevity' : label + '’s health'}{' '}
                      <ArrowUpRight size={16} aria-hidden />
                    </Link>
                    {items.map(([text, url]) => (
                      <Link prefetch={false} href={url} key={url} onNavigate={close}>
                        {text}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Link
              key={href}
              prefetch={false}
              href={href}
              onNavigate={close}
              aria-current={current === href ? 'page' : undefined}
            >
              {title}
            </Link>
          ),
        )}
      </nav>
      <div className="practice-contact">
        <a href={offices[0].href} className="practice-phone">
          <Phone size={15} aria-hidden />
          {offices[0].phone}
        </a>
        <Link href="/request" prefetch={false} className="practice-cta" onNavigate={close}>
          Consultation <ArrowUpRight size={17} aria-hidden />
        </Link>
        <button
          type="button"
          className="menu-trigger"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu size={24} aria-hidden />
        </button>
      </div>
      <dialog className="practice-menu" ref={drawer} aria-label="Menu">
        <div>
          <Link prefetch={false} className="practice-brand" href="/" onNavigate={close}>
            <img src={logo} alt="AsandraMD" width="160" height="22" />
          </Link>
          <button type="button" aria-label="Close menu" onClick={close}>
            <X size={23} aria-hidden />
          </button>
        </div>
        <nav aria-label="Mobile navigation">
          {links.map(([title, href]) =>
            title === 'Treatments' ? (
              <details key={href}>
                <summary>
                  {title} <ChevronDown size={19} aria-hidden />
                </summary>
                {care.map(([name, path]) => (
                  <Link key={path} href={path} prefetch={false} onNavigate={close}>
                    {name === 'Longevity' ? name : name + '’s health'}
                  </Link>
                ))}
                <Link href="/how-it-works" prefetch={false} onNavigate={close}>
                  How it works
                </Link>
              </details>
            ) : (
              <Link key={href} href={href} prefetch={false} onNavigate={close}>
                {title}
              </Link>
            ),
          )}
        </nav>
        <Link href="/request" className="practice-cta" prefetch={false} onNavigate={close}>
          Request a consultation <ArrowUpRight size={17} aria-hidden />
        </Link>
        {offices.map(({ name, phone, href }) => (
          <a key={name} href={href}>
            {name} <span>{phone}</span>
          </a>
        ))}
      </dialog>
    </header>
  )
}
