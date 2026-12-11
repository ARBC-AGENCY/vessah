'use client'
import { useMemo, useState } from 'react'
import Image from 'next/image'
import TLink from './TLink'
import { href as L, type Locale } from '@/i18n'
import { AnimatePresence, motion } from 'motion/react'

export type Item = { id: string; slug: string; titre: string; secteur: string; village: string; etat: string; date: string; resume: string; beneficiaires: string | null; photo: { src: string; alt: string } | null }
type Labels = { tous: string; tousVillages: string; filtrer: string; un: string; plusieurs: string; vide: string; benef: string; etat: Record<string, string>; secteurs: Record<string, string> }

export function RealisationsGrid({ items, locale, labels }: { items: Item[]; locale: Locale; labels: Labels }) {
  const secteurs = Object.entries(labels.secteurs).map(([value, label]) => ({ value, label }))
  const [secteur, setSecteur] = useState('')
  const [village, setVillage] = useState('')
  const villages = useMemo(() => Array.from(new Set(items.map((i) => i.village))).sort(), [items])
  const list = items.filter((i) => (!secteur || i.secteur === secteur) && (!village || i.village === village))
  const label = (v: string) => labels.secteurs[v] || v

  return (
    <>
      <div className="flex flex-wrap gap-2 items-center">
        <button onClick={() => setSecteur('')} className={`px-4 py-2 text-[12px] font-bold uppercase tracking-wider border ${!secteur ? 'bg-navy text-white border-navy' : 'border-navy/20 text-navy'}`}>{labels.tous}</button>
        {secteurs.map((s) => (
          <button key={s.value} onClick={() => setSecteur(s.value === secteur ? '' : s.value)} className={`px-4 py-2 text-[12px] font-bold uppercase tracking-wider border transition-colors ${secteur === s.value ? 'bg-navy text-white border-navy' : 'border-navy/20 text-navy hover:border-navy'}`}>{s.label}</button>
        ))}
        <select value={village} onChange={(e) => setVillage(e.target.value)} className="ml-auto bg-white border border-navy/20 px-3 py-2 text-[13px] font-semibold text-navy" aria-label={labels.filtrer}>
          <option value="">{labels.tousVillages}</option>
          {villages.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
      </div>
      <p className="mt-6 t-small text-mist">{list.length} {list.length > 1 ? labels.plusieurs : labels.un}</p>
      {items.length === 0 && <p className="mt-6 text-mist">{labels.vide}</p>}
      <motion.ul layout className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {list.map((r) => (
            <motion.li layout key={r.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4 }} className="bg-white group">
              <TLink href={L(locale, `/actions-citoyennes/${r.slug}`)} className="block">
                <div className="relative aspect-[4/3] bg-navy/5 overflow-hidden">
                  {r.photo && <Image src={r.photo.src} alt={r.photo.alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />}
                  <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-widest px-2 py-1 ${r.etat === 'achevee' ? 'bg-gold text-navy' : 'bg-white text-navy'}`}>{labels.etat[r.etat]}</span>
                </div>
                <div className="p-6">
                  <p className="t-label text-blue">{label(r.secteur)} · {r.village}</p>
                  <h2 className="mt-2 t-h3 text-navy">{r.titre}</h2>
                  <p className="mt-2 t-small text-mist line-clamp-2">{r.resume}</p>
                  {r.beneficiaires && <p className="mt-3 t-small font-semibold text-navy">{r.beneficiaires} {labels.benef}</p>}
                </div>
              </TLink>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  )
}
