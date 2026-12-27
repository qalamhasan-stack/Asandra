'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Plus } from 'lucide-react'
import { menuChapters } from './navigation'
import styles from './Header.module.css'

type HeaderProps = {
  logo: string
  darkLogo: string
  previews?: ReactNode[]
}

export default function Header({ logo, darkLogo, previews }: HeaderProps) {
  const path = usePathname().replace(/\/$/, '') || '/'
  const menu = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [pastHero, setPastHero] = useState(false)
  const solid = path !== '/' || pastHero

  useEffect(() => {
    menu.current?.close()
    const hero = document.querySelector('.experience')
    if (!hero || path !== '/') return
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), {
      rootMargin: '-48px 0px 0px',
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [path])

  function showMenu() {
    const dialog = menu.current!
    setActive(0)
    setOpen(true)
    dialog.showModal()
    dialog.querySelectorAll('details').forEach((group) => (group.open = false))
    dialog.querySelector('nav')!.scrollTop = 0
  }

  function closeMenu() {
    menu.current?.close()
  }

  // Keep the controls in the dialog's native focus trap while the menu is open.
  function bar(expanded: boolean) {
    return (
      <>
        <button
          className={expanded ? styles.toggle : 'menu-toggle ' + styles.toggle}
          aria-label={expanded ? 'Close menu' : 'Open menu'}
          aria-haspopup="dialog"
          aria-controls="site-menu"
          aria-expanded={expanded || open}
          onClick={expanded ? closeMenu : showMenu}
        >
          <span className={styles.lines} aria-hidden="true" />
          {expanded ? 'Close' : 'Menu'}
        </button>
        <Link prefetch={false} href="/" aria-label="Asandra MD home" onNavigate={closeMenu}>
          <img
            className={styles.wordmark}
            width="172"
            height="23"
            src={!expanded && solid ? darkLogo : logo}
            alt="AsandraMD"
          />
        </Link>
        <Link
          prefetch={false}
          href="/request"
          className={'button nav-consult ' + styles.consult}
          onNavigate={closeMenu}
        >
          <span>Request a consultation</span>
          <span>Book</span>
        </Link>
      </>
    )
  }

  function chapterName(index: number) {
    const { number, title } = menuChapters[index]
    return (
      <>
        <span className={styles.number} aria-hidden="true">
          {number}
        </span>
        {title}
      </>
    )
  }

  function pages(index: number) {
    return (
      <ul className={styles.pages}>
        {menuChapters[index].links.map(([label, href]) => (
          <li key={href}>
            <Link
              prefetch={false}
              href={href}
              aria-current={path === href ? 'page' : undefined}
              onNavigate={closeMenu}
            >
              {label}
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <header className={'topbar ' + styles.bar} data-solid={solid || undefined}>
        {bar(false)}
      </header>
      <dialog
        id="site-menu"
        ref={menu}
        className={styles.menu}
        aria-label="Menu"
        onClose={() => setOpen(false)}
      >
        <div className={styles.bar}>{bar(true)}</div>
        <nav aria-label="Main menu" className={styles.content}>
          <ol className={'desktop-menu ' + styles.chapters}>
            {menuChapters.map(({ title, lead, number, links }, i) => (
              <li key={title}>
                <Link
                  className={styles.chapter}
                  href={links[0][1]}
                  prefetch={false}
                  data-active={active === i || undefined}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onNavigate={closeMenu}
                >
                  {chapterName(i)}
                </Link>
                {active === i && (
                  <div className={styles.panel}>
                    <span className={styles.caption}>
                      {number} &nbsp; {title}
                    </span>
                    <p>{lead}</p>
                    {pages(i)}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <div className={'mobile-menu ' + styles.accordion}>
            {menuChapters.map(({ title }, i) => (
              <details key={title} name="chapter">
                <summary className={styles.chapter}>
                  {chapterName(i)}
                  <Plus aria-hidden="true" size={22} />
                </summary>
                {pages(i)}
              </details>
            ))}
          </div>
          <div className={styles.visual} aria-hidden="true">
            {previews?.map((picture, i) => (
              <div key={menuChapters[i].title} data-active={active === i || undefined}>
                {picture}
              </div>
            ))}
          </div>
          <div className={styles.foot}>
            <Link prefetch={false} href="/locations#section-2" onNavigate={closeMenu}>
              Beverly Hills <span>By appointment</span>
            </Link>
            <Link prefetch={false} href="/locations#section-3" onNavigate={closeMenu}>
              Newport Beach <span>By appointment</span>
            </Link>
            <Link prefetch={false} href="/locations#section-4" onNavigate={closeMenu}>
              Virtual <span>California and New York</span>
            </Link>
            <div>
              <Link prefetch={false} href="/videos" onNavigate={closeMenu}>
                Press
              </Link>
              <Link prefetch={false} href="/locations" onNavigate={closeMenu}>
                Contact
              </Link>
            </div>
            <Link prefetch={false} className="button" href="/request" onNavigate={closeMenu}>
              Request a consultation
            </Link>
          </div>
        </nav>
      </dialog>
    </>
  )
}
