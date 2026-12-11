'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'

/**
 * Loading screen, slow and cinematic (~5 s):
 *   0.0 s  navy screen, a thin gold line draws across
 *   0.6 s  the logo is revealed by a soft mask, drifting in from a slight scale
 *   0.8 s  counter 00 → 100 over 3 s, easing out
 *   2.6 s  tagline fades in
 *   4.2 s  content lifts, then the two panels part slowly
 * Runs once per session.
 */
export default function Preloader({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null)
  // Rendered on the server so the page never flashes underneath before hydration; removed at once on repeat visits.
  const [show, setShow] = useState(true)

  useEffect(() => {
    let seen = false
    try { seen = sessionStorage.getItem('mv-preloaded') === '1' } catch {}
    if (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShow(false); return }
    try { sessionStorage.setItem('mv-preloaded', '1') } catch {}
  }, [])

  useEffect(() => {
    const el = root.current
    if (!show || !el) return
    window.__lenis?.stop()
    document.body.style.overflow = 'hidden'
    const counter = { v: 0 }
    const num = el.querySelector<HTMLElement>('.pl-num')!
    const q = gsap.utils.selector(el)
    const tl = gsap.timeline({
      onComplete: () => {
        document.body.style.overflow = ''
        window.__lenis?.start()
        setShow(false)
        requestAnimationFrame(() => window.dispatchEvent(new Event('mv:probe')))
      },
    })
    tl.fromTo(q('.pl-line'), { scaleX: 0 }, { scaleX: 1, duration: 2.6, ease: 'power2.inOut', transformOrigin: 'left' }, 0)
      .fromTo(q('.pl-logo'), { clipPath: 'inset(0 100% 0 0)', scale: 1.06, opacity: 0.6 }, { clipPath: 'inset(0 -2% 0 0)', scale: 1, opacity: 1, duration: 2.4, ease: 'power2.inOut' }, 0.6)
      .to(counter, { v: 100, duration: 3, ease: 'power2.out', onUpdate: () => { num.textContent = String(Math.round(counter.v)).padStart(2, '0') } }, 0.8)
      .fromTo(q('.pl-label'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power2.out' }, 2.6)
      .fromTo(q('.pl-tag'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power2.out' }, 3.0)
      .to(q('.pl-content'), { y: -40, opacity: 0, duration: 1.0, ease: 'power2.inOut' }, 4.2)
      .to(q('.pl-panel-top'), { yPercent: -100, duration: 1.4, ease: 'expo.inOut' }, 4.6)
      .to(q('.pl-panel-bottom'), { yPercent: 100, duration: 1.4, ease: 'expo.inOut' }, 4.6)
    return () => { tl.kill() }
  }, [show])

  if (!show) return null
  return (
    <div ref={root} data-overlay className="fixed inset-0 z-[9900] text-white" aria-hidden="true">
      <div className="pl-panel-top absolute inset-x-0 top-0 h-1/2 bg-navy" />
      <div className="pl-panel-bottom absolute inset-x-0 bottom-0 h-1/2 bg-navy" />
      <div className="pl-content absolute inset-0 grid place-items-center">
        <div className="w-[min(70vw,400px)]">
          <div className="pl-logo will-change-transform"><Image src="/images/logo-white.webp" alt="" width={1200} height={431} priority /></div>
          <div className="pl-line mt-8 h-px w-full bg-gold/70" />
          <div className="mt-5 flex items-end justify-between">
            <div>
              <span className="pl-label block t-label text-white/60">{label}</span>
              <span className="pl-tag it block mt-1 text-white/80 text-lg">Mohamed Vessah</span>
            </div>
            <span className="pl-num font-extrabold text-gold text-5xl leading-none tabular-nums">00</span>
          </div>
        </div>
      </div>
    </div>
  )
}
