'use client'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

type Photo = { src: string; full: string; alt: string; width: number; height: number; legende: string }

/** Masonry-ish photo grid + keyboard-navigable lightbox. */
export function Lightbox({ photos, labels }: { photos: Photo[]; labels: { vide: string; agrandir: string; prev: string; next: string; close: string } }) {
  const [i, setI] = useState<number | null>(null)
  const close = useCallback(() => setI(null), [])
  const step = useCallback((d: number) => setI((x) => (x === null ? null : (x + d + photos.length) % photos.length)), [photos.length])
  useEffect(() => {
    if (i === null) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [i, close, step])
  if (!photos.length) return <p className="text-mist">{labels.vide}</p>
  return (
    <>
      <div className="columns-2 md:columns-3 gap-3 [&>button]:mb-3">
        {photos.map((p, idx) => (
          <button key={p.src} onClick={() => setI(idx)} className="block w-full break-inside-avoid group relative overflow-hidden bg-ice" aria-label={`${labels.agrandir} : ${p.alt}`}>
            <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(min-width:768px) 33vw, 50vw" className="w-full h-auto transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]" />
          </button>
        ))}
      </div>
      <AnimatePresence>
        {i !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label={photos[i].alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-deep/95 grid place-items-center p-4" onClick={close}>
            <motion.div key={i} initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.35 }} className="relative max-w-6xl w-full" onClick={(e) => e.stopPropagation()}>
              <div className="relative w-full h-[80vh]"><Image src={photos[i].full || photos[i].src} alt={photos[i].alt} fill sizes="100vw" className="object-contain" /></div>
              {(photos[i].legende || photos[i].alt) && <p className="mt-3 text-center text-white/80 text-sm">{photos[i].legende || photos[i].alt}</p>}
            </motion.div>
            <button onClick={(e) => { e.stopPropagation(); step(-1) }} className="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white text-2xl hover:bg-gold hover:text-navy" aria-label={labels.prev}>‹</button>
            <button onClick={(e) => { e.stopPropagation(); step(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white text-2xl hover:bg-gold hover:text-navy" aria-label={labels.next}>›</button>
            <button onClick={close} className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 text-white text-xl hover:bg-gold hover:text-navy" aria-label={labels.close}>×</button>
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-xs tabular-nums">{i + 1} / {photos.length}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
