import Image from 'next/image'
import type { Document } from '@/payload-types'
import { Reveal } from './Reveal'
import { Arrow } from './Title'

/** Numbered document list from the mockup; the "mise en avant" item carries the Massangam skyline strip. */
export function DocList({ docs, empty }: { docs: Document[]; empty: string }) {
  if (!docs.length) return <p className="mt-10 text-white/60">{empty}</p>
  return (
    <ul className="mt-12 space-y-4">
      {docs.map((d, i) => (
        <Reveal as="li" key={d.id} delay={0.08 * i}>
          <a
            href={d.url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative flex items-center gap-6 border border-white/30 px-5 py-5 lg:px-8 lg:py-6 overflow-hidden transition-colors hover:border-gold ${d.miseEnAvant ? 'border-transparent' : ''}`}
          >
            {d.miseEnAvant && (
              <>
                <Image src="/images/massangam-skyline.webp" alt="" fill sizes="100vw" className="object-cover" />
                <span className="absolute inset-0 bg-navy/60" />
              </>
            )}
            <span className="relative text-gold font-bold text-[13px] tabular-nums w-7">{String(i + 1).padStart(2, '0')}</span>
            <span className="relative flex-1 min-w-0">
              <span className="block font-semibold t-body lg:text-[18px]">{d.titre}</span>
            </span>
            {d.description && <span className="relative hidden md:block t-small text-white/70 max-w-[240px] leading-snug">{d.description}</span>}
            <span className={`relative w-10 h-10 rounded-full border grid place-items-center transition-colors ${d.miseEnAvant ? 'bg-gold text-navy border-gold' : 'border-white/50 group-hover:bg-gold group-hover:text-navy group-hover:border-gold'}`}>
              <Arrow />
            </span>
          </a>
        </Reveal>
      ))}
    </ul>
  )
}
