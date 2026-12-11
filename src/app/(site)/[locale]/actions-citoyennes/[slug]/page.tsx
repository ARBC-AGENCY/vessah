import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Rich from '@/components/Rich'
import TLink from '@/components/TLink'
import { Chip, Arrow } from '@/components/Title'
import { getRealisation, img, fmtDate } from '@/lib/data'
import { getDict, href as L, isLocale } from '@/i18n'

export const revalidate = 300
type P = { params: Promise<{ locale: string; slug: string }> }
const safe = (s: string) => /^[a-z0-9-]{1,80}$/.test(s)

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params
  const r = isLocale(locale) && safe(slug) ? await getRealisation(locale, slug) : null
  return r ? { title: r.titre, description: r.resume } : {}
}

export default async function Realisation({ params }: P) {
  const { locale, slug } = await params
  if (!isLocale(locale) || !safe(slug)) notFound()
  const dict = getDict(locale); const d = dict.actions
  const r = await getRealisation(locale, slug)
  if (!r) notFound()
  const photos = (r.photos || []).map((p) => img(p, 'wide')).filter(Boolean)
  const facts: [string, string][] = [
    [d.secteur, d.secteurs[r.secteur] || r.secteur],
    [d.village, r.village],
    [d.date, new Date(r.date).toLocaleDateString(locale === 'en' ? 'en-GB' : 'fr-FR', { month: 'long', year: 'numeric' })],
    [d.etatLabel, d.etat[r.etat]],
    ...(r.beneficiaires ? [[d.benef, r.beneficiaires] as [string, string]] : []),
  ]
  return (
    <article>
      <header data-theme="dark" className="bg-navy text-white">
        <div className="wrap pt-[calc(var(--header-h)+2.5rem)] pb-14 lg:pb-20">
          <Chip blue>{d.ficheChip}</Chip>
          <h1 className="mt-6 t-display max-w-4xl">{r.titre}</h1>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {facts.map(([k, v]) => <div key={k}><dt className="t-label text-gold">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>)}
          </dl>
        </div>
      </header>
      {photos[0] && <div className="wrap -mt-8"><div className="relative aspect-[16/8] bg-ice"><Image src={photos[0]!.src} alt={photos[0]!.alt} fill priority sizes="100vw" className="object-cover" /></div></div>}
      <div className="wrap section grid lg:grid-cols-[1fr_300px] gap-12">
        <div className="max-w-3xl">
          <p className="t-lead text-navy font-medium">{r.resume}</p>
          <Rich data={r.description} className="mt-8" />
          {photos.length > 1 && <div className="mt-10 grid grid-cols-2 gap-3">{photos.slice(1).map((p) => <div key={p!.src} className="relative aspect-[4/3]"><Image src={p!.src} alt={p!.alt} fill sizes="50vw" className="object-cover" /></div>)}</div>}
          {r.temoignages && r.temoignages.filter((t) => t.autorise).length > 0 && (
            <div className="mt-14">
              <p className="chip">{d.temoignages}</p>
              <div className="mt-6 grid md:grid-cols-2 gap-6">
                {r.temoignages.filter((t) => t.autorise).map((t) => (
                  <blockquote key={t.id} className="bg-ice p-6"><p className="it text-navy t-h3 leading-snug">« {t.texte} »</p><footer className="mt-4 t-small font-bold text-navy">{t.nom}{t.qualite ? <span className="font-normal text-mist"> · {t.qualite}</span> : null}</footer></blockquote>
                ))}
              </div>
            </div>
          )}
        </div>
        <aside className="space-y-6 lg:sticky lg:top-28 self-start">
          {r.sources && r.sources.length > 0 && (
            <div className="bg-ice p-6">
              <p className="t-label text-navy/70">{d.justificatifs}</p>
              <ul className="mt-3 space-y-2 t-small">
                {r.sources.map((s) => {
                  const f = typeof s.fichier === 'object' && s.fichier ? img(s.fichier as never)?.src : null
                  const href = f || s.url
                  return <li key={s.id}>{href ? <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-blue underline underline-offset-4">{s.titre}</a> : s.titre}</li>
                })}
              </ul>
            </div>
          )}
          <TLink href={L(locale, '/actions-citoyennes')} className="btn btn-navy">{d.toutes} <Arrow /></TLink>
          <p className="t-small text-mist">{dict.common.majLe} {fmtDate(r.updatedAt, locale)}.</p>
        </aside>
      </div>
    </article>
  )
}
