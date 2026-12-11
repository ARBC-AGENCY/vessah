'use client'
import { useEffect, useRef } from 'react'
import { useInView, animate } from 'motion/react'

/** Animates "56 M", "2350", "04" while keeping the exact formatting of the value. */
export default function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20% 0px' })
  useEffect(() => {
    const el = ref.current
    if (!el || !inView) return
    const m = value.match(/^(\D*)(\d+)(.*)$/)
    if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = value; return }
    const [, pre, num, post] = m
    const target = parseInt(num, 10)
    const pad = num.length
    const ctrl = animate(0, target, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { el.textContent = pre + String(Math.round(v)).padStart(pad, '0') + post },
    })
    return () => ctrl.stop()
  }, [inView, value])
  return <span ref={ref} className={className}>{value}</span>
}
