'use client'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Programme } from '@/payload-types'

type Axe = NonNullable<Programme['axes']>[number]

/** Accordion of programme axes: besoin → solution → résultats → conditions. */
type Labels = { vide: string; competence: string; besoin: string; solution: string; resultats: string; conditions: string }
export function Axes({ axes, labels }: { axes: Axe[]; labels: Labels }) {
  const [open, setOpen] = useState<number | null>(0)
  if (!axes.length) return <p className="mt-10 text-mist">{labels.vide}</p>
  return (
    <ul className="mt-10 border-t border-navy/10">
      {axes.map((a, i) => {
        const isOpen = open === i
        return (
          <li key={a.id || i} className="border-b border-navy/10">
            <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="w-full flex items-center gap-6 py-6 text-left group">
              <span className="text-gold-deep font-extrabold tabular-nums w-10">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1 text-navy t-h3 font-bold group-hover:text-blue transition-colors">{a.titre}</span>
              {a.competenceCommunale && <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest text-blue border border-blue/30 px-2 py-1">{labels.competence}</span>}
              <span className={`w-10 h-10 rounded-full border border-navy/20 grid place-items-center transition-transform duration-500 ${isOpen ? 'rotate-45 bg-navy text-white' : ''}`}>+</span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                  <div className="grid md:grid-cols-2 gap-6 pb-8 pl-16">
                    {[[labels.besoin, a.besoin], [labels.solution, a.solution], [labels.resultats, a.resultats], [labels.conditions, a.conditions]].map(([k, v]) => v ? (
                      <div key={k} className="bg-ice p-5">
                        <p className="t-label text-blue">{k}</p>
                        <p className="mt-2 t-small text-ink/85 leading-relaxed whitespace-pre-line">{v}</p>
                      </div>
                    ) : null)}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}
