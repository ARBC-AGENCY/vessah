'use client'
import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'

const v: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (d: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] } }),
}

/** Fade-up on enter. Server-rendered content stays visible without JS (opacity set by motion only on mount). */
export function Reveal({ children, delay = 0, className, as = 'div', ...rest }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li' | 'article'; [k: `data-${string}`]: string }) {
  const M = motion[as]
  return (
    <M {...rest} className={className} variants={v} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10% 0px' }} custom={delay}>
      {children}
    </M>
  )
}

/** Splits a title into words that rise one after another (observer on the parent: clipped children never "intersect"). */
export function Words({ text, className }: { text: string; className?: string }) {
  return (
    <motion.span className={className} aria-label={text} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom">
          <motion.span
            className="inline-block"
            variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.8, delay: 0.05 * i, ease: [0.16, 1, 0.3, 1] } } }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </motion.span>
  )
}
