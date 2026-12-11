'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import TLink from './TLink'
import { href as L, NAV_KEYS, type Dictionary, type Locale } from '@/i18n'

type Props = { dict: Dictionary; locale: Locale }

/**
 * Fixed header with frosted pills (logo, nav, language, menu). Transparent at the top of a page,
 * frosted once scrolled. Text turns white when the pills sit over a [data-theme=dark] section.
 * Below xl: full-screen menu panel that slides down (GSAP), items rising one by one.
 */
export default function Header({ dict, locale }: Props) {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [atTop, setAtTop] = useState(true)
  const panel = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const other: Locale = locale === 'fr' ? 'en' : 'fr'
  const switchHref = pathname.replace(/^\/(fr|en)/, `/${other}`)
  const links = NAV_KEYS.map((n, i) => ({ href: L(locale, n.path), label: dict.nav[n.key], n: String(i + 1).padStart(2, '0') }))
  const isActive = (h: string) => pathname === h

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    let ticking = false
    const probe = () => {
      setAtTop(window.scrollY < 24)
      // What actually sits under the header pills (ignoring the header itself)?
      const under = document.elementsFromPoint(window.innerWidth / 2, 44).find((el) => !el.closest('header') && !el.closest('#site-menu') && !el.closest('[data-overlay]'))
      setDark(under?.closest('[data-theme]')?.getAttribute('data-theme') === 'dark')
    }
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { probe(); ticking = false }) }
    probe()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('mv:probe', probe) // fired when the preloader / page transition finishes
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); window.removeEventListener('mv:probe', probe) }
  }, [pathname])

  useEffect(() => { if (panel.current) gsap.set(panel.current, { yPercent: -100, visibility: 'hidden' }) }, [])

  useEffect(() => {
    const el = panel.current
    if (!el) return
    if (!open && el.style.visibility === 'hidden') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const items = el.querySelectorAll<HTMLElement>('.menu-item')
    const meta = el.querySelectorAll<HTMLElement>('.menu-meta')
    if (open) {
      window.__lenis?.stop(); document.body.style.overflow = 'hidden'; el.style.visibility = 'visible'
      if (reduced) { gsap.set(el, { yPercent: 0 }); gsap.set([items, meta], { y: 0, opacity: 1 }); return }
      gsap.timeline({ defaults: { ease: 'power4.inOut' } })
        .to(el, { yPercent: 0, duration: 0.7 })
        .fromTo(items, { y: '110%' }, { y: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out' }, 0.3)
        .fromTo(meta, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05 }, 0.6)
    } else {
      document.body.style.overflow = ''; window.__lenis?.start()
      gsap.to(el, { yPercent: -100, duration: reduced ? 0 : 0.6, ease: 'power4.inOut', onComplete: () => { el.style.visibility = 'hidden' } })
    }
  }, [open])

  const isDark = dark && !open
  // Pills are always frosted below xl (glass look on phones); on large screens they turn transparent at the very top of a page.
  const pill = `pill ${isDark ? 'pill-on-dark' : 'pill-on-light'} ${atTop && !open ? 'xl:!bg-transparent xl:!border-transparent xl:!shadow-none' : ''}`
  const tone = isDark ? 'text-white' : 'text-navy'

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[9500] flex items-center justify-between gap-3 px-4 py-4 md:px-6 2xl:px-10 transition-colors duration-500 ${tone}`}>
        <TLink href={L(locale)} aria-label="Vessah 27" className={`${pill} flex items-center px-3 py-2 md:px-4 shrink-0`}>
          <Image src={isDark ? '/images/logo-white.webp' : '/images/logo-color.webp'} alt="Vessah 27" width={1200} height={431} priority className="h-8 md:h-9 w-auto" />
        </TLink>

        <nav className={`${pill} hidden xl:flex items-center gap-5 2xl:gap-7 px-6 py-3.5`} aria-label="Principal">
          {links.map((l) => (
            <TLink key={l.href} href={l.href} aria-current={isActive(l.href) ? 'page' : undefined} className={`u-link whitespace-nowrap text-[11px] 2xl:text-[12px] font-bold tracking-[0.08em] uppercase ${isActive(l.href) ? 'is-active' : ''}`}>{l.label}</TLink>
          ))}
          <span className="h-3 w-px bg-current opacity-25" aria-hidden />
          <a href={switchHref} lang={other} className="u-link text-[11px] font-bold tracking-[0.08em] uppercase opacity-60 hover:opacity-100" aria-label={dict.nav.switch}>{other.toUpperCase()}</a>
        </nav>

        <div className="flex items-center gap-2">
          <TLink href={L(locale, '/rejoindre')} className={`hidden md:inline-flex items-center rounded-full px-5 py-3.5 text-[11px] font-bold tracking-[0.08em] uppercase whitespace-nowrap transition-colors duration-500 ${isDark ? 'bg-gold text-navy hover:bg-white' : 'bg-navy text-white hover:bg-blue'}`}>{dict.nav.rejoindre}</TLink>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="site-menu" className={`${pill} flex xl:hidden items-center gap-3 px-4 py-3 text-[11px] font-bold tracking-[0.1em] uppercase`}>
            <span>{open ? dict.nav.fermer : dict.nav.menu}</span>
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ${open ? 'translate-y-[5.5px] rotate-45' : ''}`} />
              <span className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ${open ? '-translate-y-[5.5px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </header>

      <div id="site-menu" ref={panel} className="fixed inset-0 z-[9400] flex flex-col justify-between bg-navy text-white px-5 pb-8 pt-24 md:px-8 xl:hidden" style={{ visibility: 'hidden' }} aria-hidden={!open}>
        <ul className="flex flex-col gap-1">
          {links.map((l) => (
            <li key={l.href} className="overflow-hidden pb-[0.1em] -mb-[0.1em]">
              <TLink href={l.href} onClick={() => setOpen(false)} className="menu-item flex items-baseline gap-4 py-1.5">
                <span className="text-[11px] font-bold tracking-[0.1em] text-gold tabular-nums">{l.n}</span>
                <span className={`font-extrabold tracking-tight text-[clamp(28px,7.5vw,56px)] leading-[1.05] ${isActive(l.href) ? 'it text-gold font-medium' : ''}`}>{l.label}</span>
              </TLink>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <TLink href={L(locale, '/rejoindre')} onClick={() => setOpen(false)} className="menu-meta btn btn-gold">{dict.nav.rejoindre}</TLink>
          <a href={switchHref} lang={other} className="menu-meta u-link text-[12px] font-bold tracking-[0.1em] uppercase text-white/70">{dict.nav.switch}</a>
        </div>
      </div>
    </>
  )
}
