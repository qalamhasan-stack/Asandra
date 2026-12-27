'use client'

import { ArrowUpRight, Plus } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { chapters } from '@/components/navigation'
import { offices } from '@/app/request/consultation'
import Signature from './Signature'
import { scrollFallback } from './scrollFallback'

type MenuLink = readonly [title: string, path: string, items?: readonly (readonly [string, string])[]]
const links: readonly MenuLink[] = [
  ['Dr. Asandra', '/dr-asandra'],
  chapters[1],
  chapters[2],
  chapters[3],
  ['Patient stories', '/journal#stories'],
  ['Journal', '/journal'],
  ['Locations', '/locations'],
]

type Props = { logo: string; whiteLogo: string; previews: Record<string, ReactNode> }

export default function Navigation({ logo, whiteLogo, previews }: Props) {
  const current = usePathname().replace(/\/$/, '') || '/'
  const [preview, setPreview] = useState(links[0][1])
  const [intro, setIntro] = useState(current === '/')
  const [treatment, setTreatment] = useState('')
  const drawer = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(scrollFallback, [current])

  function showPreview(path: string) {
    const activate = () => setPreview(path)
    return { onMouseEnter: activate, onFocus: activate }
  }
  function close() {
    drawer.current?.close()
  }

  function showMenu() {
    if (!drawer.current) return
    setIntro(false)
    setPreview(links[0][1])
    setTreatment('')
    drawer.current.showModal()
    drawer.current.scrollTop = 0
    setOpen(true)
  }

  useEffect(() => {
    if (current !== '/') setIntro(false)
    close()
  }, [current])

  function bar(inMenu: boolean) {
    return (
      <div className="practice-bar">
        <button
          type="button"
          className="menu-trigger"
          ref={inMenu ? undefined : trigger}
          aria-label={inMenu ? 'Close menu' : 'Open menu'}
          aria-haspopup={inMenu ? undefined : 'dialog'}
          aria-expanded={inMenu ? undefined : open}
          aria-controls={inMenu ? undefined : 'practice-menu'}
          onClick={inMenu ? close : showMenu}
        >
          <span className="menu-lines" aria-hidden />
          <span>{inMenu ? 'Close' : 'Menu'}</span>
        </button>
        <Link
          href="/"
          aria-label="AsandraMD home"
          className="practice-brand"
          prefetch={false}
          onClick={(event) => {
            if (inMenu) close()
            else if (
              current === '/' &&
              !scrollY &&
              !location.hash &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey
            ) {
              event.preventDefault()
              setIntro(true)
            }
          }}
        >
          <img src={logo} alt="AsandraMD" width="172" height="23" />
        </Link>
        <Link
          className="practice-book"
          href="/request"
          aria-label="Consultation"
          prefetch={false}
          onNavigate={close}
        >
          Consult<span>ation</span>
          <ArrowUpRight size={17} aria-hidden />
        </Link>
      </div>
    )
  }

  return (
    <>
      <header className="practice-nav topbar">
        {bar(false)}
        <dialog
          ref={drawer}
          id="practice-menu"
          className="practice-menu"
          aria-label="Menu"
          onClose={() => {
            setOpen(false)
            trigger.current?.focus({ preventScroll: true })
          }}
        >
          {bar(true)}
          <div className="menu-layout">
            <div className="menu-list">
              <nav aria-label="Main navigation">
                {links.map(([title, href, items]) => {
                  const expanded = treatment === href
                  return (
                    <div key={href} className="menu-section" {...showPreview(href)}>
                      <div className="menu-row">
                        <Link
                          href={href}
                          prefetch={false}
                          onNavigate={close}
                          aria-current={current === href ? 'page' : undefined}
                        >
                          {title}
                          {!items && <ArrowUpRight size={23} aria-hidden />}
                        </Link>
                        {items && (
                          <button
                            type="button"
                            aria-label={
                              title === 'Longevity' ? 'Longevity treatments' : title + '’s health treatments'
                            }
                            aria-expanded={expanded}
                            aria-controls={'options-' + title}
                            onClick={() => setTreatment(expanded ? '' : href)}
                          >
                            <Plus size={24} aria-hidden />
                          </button>
                        )}
                      </div>
                      {items && (
                        <div className="menu-care" id={'options-' + title} hidden={!expanded}>
                          {items.map(([name, path]) => (
                            <Link
                              key={path}
                              href={path}
                              prefetch={false}
                              onNavigate={close}
                              aria-current={current === path ? 'page' : undefined}
                            >
                              {name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
                <div className="menu-shortcuts" {...showPreview('/#treatments')}>
                  <Link href="/#treatments" prefetch={false} onNavigate={close}>
                    Treatments <ArrowUpRight size={16} aria-hidden />
                  </Link>
                  <Link href="/how-it-works" prefetch={false} onNavigate={close}>
                    How it works <ArrowUpRight size={16} aria-hidden />
                  </Link>
                </div>
              </nav>
              <div className="menu-offices">
                {offices.map(({ name, phone, href }) => (
                  <a key={name} href={href}>
                    {name}
                    <span>{phone}</span>
                  </a>
                ))}
              </div>
            </div>
            <div className="menu-photos" aria-hidden>
              {Object.entries(previews).map(([path, photo]) => (
                <div key={path} data-path={path} data-active={path === preview}>
                  {photo}
                </div>
              ))}
            </div>
          </div>
        </dialog>
      </header>
      {intro && current === '/' && <Signature logo={whiteLogo} onFinish={setIntro} />}
    </>
  )
}
