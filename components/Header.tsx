'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Menu, Phone, X } from 'lucide-react'
import { chapters } from './navigation'

export default function Header({ logo, darkLogo }: { logo: string; darkLogo: string }) {
  const path = usePathname().replace(/\/$/, '') || '/'
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const mobile = useRef<HTMLDialogElement>(null)
  const nav = useRef<HTMLElement>(null)
  const hovered = useRef<number | null>(null)

  useEffect(() => {
    setOpen(null)
    mobile.current?.close()
    function scroll() {
      setSolid(window.scrollY > 36)
      setOpen(null)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [path])

  return (
    <>
      <header className={`topbar ${solid || path !== '/' ? 'solid' : ''}`}>
        <Link prefetch={false} className="wordmark" href="/" aria-label="Asandra MD home">
          <img width="172" height="23" src={darkLogo} alt="AsandraMD" />
        </Link>
        <nav
          aria-label="Main navigation"
          ref={nav}
          onMouseLeave={() => setOpen(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open !== null) {
              nav.current?.querySelectorAll('button')[open]?.focus()
              setOpen(null)
            }
          }}
        >
          {chapters.slice(0, -1).map(([name, href, links], i) => (
            <div
              className="nav-group"
              key={name}
              onMouseEnter={(e) => {
                if (matchMedia('(hover:hover)').matches && !e.buttons) {
                  hovered.current = i
                  setOpen(i)
                }
              }}
            >
              <Link
                prefetch={false}
                href={href}
                aria-current={href === path ? 'page' : undefined}
                onFocus={() => setOpen((s) => (s === i ? i : null))}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setOpen(i)
                    ;(e.currentTarget.nextElementSibling as HTMLButtonElement)?.focus()
                  }
                }}
                onClick={() => setOpen(null)}
              >
                {name}
              </Link>
              <button
                type="button"
                aria-label={name + ' menu'}
                aria-expanded={open === i}
                onClick={(e) => {
                  setOpen(open === i && (hovered.current !== i || e.detail === 0) ? null : i)
                  hovered.current = null
                }}
              >
                <ChevronDown size={12} strokeWidth={1.6} />
              </button>
              <div className="nav-flyout" hidden={open !== i}>
                {links.map(([label, to]) => (
                  <Link prefetch={false} key={to} href={to} onClick={() => setOpen(null)}>
                    {label}
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
              </div>
            </div>
          ))}
          {chapters[5][2].slice(0, 2).map(([label, href]) => (
            <Link
              prefetch={false}
              key={label}
              href={href}
              aria-current={href === path ? 'page' : undefined}
              onMouseEnter={() => setOpen(null)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link prefetch={false} className="pill nav-consult" href="/request">
          <span>Request a consultation</span>
          <span className="nav-short" aria-hidden="true">
            Consultation
          </span>{' '}
          <ArrowUpRight />
        </Link>
        <button className="menu-toggle" aria-label="Open menu" onClick={() => mobile.current?.showModal()}>
          <Menu size={26} strokeWidth={1.5} />
        </button>
      </header>
      <dialog
        className="mobile-menu"
        aria-label="Menu"
        ref={mobile}
        onClick={(event) => {
          if ((event.target as Element).closest('a')) mobile.current?.close()
        }}
      >
        <div>
          <Link prefetch={false} className="wordmark" href="/">
            <img src={logo} width="172" height="23" alt="AsandraMD" />
          </Link>
          <button className="circle" onClick={() => mobile.current?.close()} aria-label="Close menu">
            <X />
          </button>
        </div>
        <nav aria-label="Site">
          {chapters.map(([name, to, links]) => (
            <details key={name} name="chapter">
              <summary>
                {name}
                <ChevronDown />
              </summary>
              {name !== 'Dr. Asandra' && name !== 'Visit' && (
                <Link prefetch={false} href={to}>
                  Overview
                  <ArrowUpRight size={16} />
                </Link>
              )}
              {links.map(([key, url]) => (
                <Link prefetch={false} key={url} href={url}>
                  {key}
                  <ArrowUpRight size={16} />
                </Link>
              ))}
            </details>
          ))}
        </nav>
        <Link prefetch={false} className="pill" href="/request">
          Request a consultation
          <ArrowUpRight />
        </Link>
        <a className="menu-call" href="tel:+14245428881">
          <Phone size={18} /> Call (424) 542-8881
        </a>
      </dialog>
    </>
  )
}
