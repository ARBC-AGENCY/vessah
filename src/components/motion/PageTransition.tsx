'use client'
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { gsap } from 'gsap'

const Ctx = createContext<{ navigate: (href: string) => void }>({ navigate: () => {} })
export const useTransition = () => useContext(Ctx)

/** Navy panel wipes up over the page, the new route renders, the panel lifts away. */
export default function PageTransition({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const pending = useRef<string | null>(null)

  useEffect(() => { if (panel.current) gsap.set(panel.current, { yPercent: 100, visibility: 'hidden' }) }, [])

  const navigate = useCallback((href: string) => {
    const [path, hash] = href.split('#')
    if (path === pathname || path === '') {
      const target = hash ? document.getElementById(hash) : null
      if (window.__lenis) window.__lenis.scrollTo(target ?? 0, { duration: 1.2 })
      else (target ?? document.documentElement).scrollIntoView({ behavior: 'smooth' })
      return
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !panel.current) { router.push(href); return }
    pending.current = href
    window.__lenis?.stop()
    gsap.fromTo(panel.current, { yPercent: 100, visibility: 'visible' }, { yPercent: 0, duration: 0.7, ease: 'power4.inOut', onComplete: () => router.push(href) })
  }, [pathname, router])

  useEffect(() => {
    if (!pending.current || !panel.current) return
    pending.current = null
    window.scrollTo(0, 0)
    window.__lenis?.scrollTo(0, { immediate: true })
    gsap.to(panel.current, { yPercent: -100, duration: 0.7, ease: 'power4.inOut', delay: 0.1, onComplete: () => { gsap.set(panel.current, { yPercent: 100, visibility: 'hidden' }); window.__lenis?.start(); window.dispatchEvent(new Event('mv:probe')) } })
  }, [pathname])

  return (
    <Ctx.Provider value={{ navigate }}>
      {children}
      <div ref={panel} aria-hidden data-overlay className="pointer-events-none fixed inset-0 z-[9000] bg-navy" style={{ visibility: 'hidden' }} />
    </Ctx.Provider>
  )
}
