import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Rich from '@/components/Rich'
import TLink from '@/components/TLink'
import { Reveal } from '@/components/Reveal'
import { Chip, Arrow } from '@/components/Title'
import ShareBar from '@/components/ShareBar'
import { getArticle, getArticles, img, fmtDate } from '@/lib/data'
import { getDict, href as L, isLocale } from '@/i18n'

export const revalidate = 120
type P = { params: Promise<{ locale: string; slug: string }> }
const safe = (s: string) => /^[a-z0-9-]{1,80}$/.test(s)

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale) || !safe(slug)) return {}
  const a = await getArticle(locale, slug)
  if (!a) return {}
  const og = img(a.couverture, 'og')
  return { title: a.titre, description: a.extrait, openGraph: { images: og ? [og.src] : [] } }
}

export default async function Article({ params }: P) {
  const { locale, slug } = await params
  if (!isLocale(locale) || !safe(slug)) notFound()
  const dict = getDict(locale); const d = dict.actualites
  const a = await getArticle(locale, slug)
  if (!a) notFound()
  const cover = img(a.couverture, 'wide')
  const more = (await getArticles(locale, 4)).docs.filter((x) => x.id !== a.id).slice(0, 3)
  return (
    <>
      <article>
        <header data-theme="dark" className="bg-navy text-white">
          <div className="wrap pt-[calc(var(--header-h)+2.5rem)] pb-14 lg:pb-20 max-w-4xl">
            <Chip blue>{d.categories[a.categorie] || a.categorie}</Chip>
            <h1 className="mt-6 t-display">{a.titre}</h1>
            <p className="mt-5 t-label text-white/70">{fmtDate(a.date, locale)}{a.lieu ? ` · ${a.lieu}` : ''}</p>
          </div>
        </header>
        {cover && (
          <div className="wrap -mt-6 lg:-mt-10">
            <Reveal className="relative aspect-[16/8] bg-ice"><Image src={cover.src} alt={cover.alt} fill priority sizes="(min-width:1280px) 1280px, 100vw" className="object-cover" /></Reveal>
          </div>
        )}
        <div className="wrap section grid lg:grid-cols-[1fr_260px] gap-12">
          <div className="max-w-3xl">
            <p className="t-lead text-navy font-medium">{a.extrait}</p>
            <Rich data={a.contenu} className="mt-8 t-body" />
            {a.galerie && a.galerie.length > 0 && (
              <div className="mt-12 grid grid-cols-2 gap-3">
                {a.galerie.map((g) => { const im = img(g, 'card'); return im ? <div key={im.src} className="relative aspect-[4/3]"><Image src={im.src} alt={im.alt} fill sizes="50vw" className="object-cover" /></div> : null })}
              </div>
            )}
            {a.sources && a.sources.length > 0 && (
              <div className="mt-12 border-t border-navy/10 pt-6 t-small text-mist">
                <p className="t-label text-navy/70">{dict.common.sources}</p>
                <ul className="mt-2 space-y-1">{a.sources.map((s) => <li key={s.id}>{s.url ? <a href={s.url} rel="noopener noreferrer nofollow" target="_blank" className="underline">{s.titre}</a> : s.titre}</li>)}</ul>
              </div>
            )}
          </div>
          <aside className="lg:sticky lg:top-28 self-start space-y-6">
            <ShareBar title={a.titre} labels={{ partager: dict.common.partager, copier: dict.common.copier, copie: dict.common.copie }} />
            <TLink href={L(locale, '/rejoindre')} className="block bg-gold text-navy p-6">
              <p className="t-label">{d.espaceTitre}</p>
              <p className="mt-2 font-bold t-h3 leading-snug">{d.espaceTexte}</p>
            </TLink>
          </aside>
        </div>
      </article>
      {more.length > 0 && (
        <section className="bg-ice">
          <div className="wrap py-14">
            <p className="chip">{dict.common.aLireAussi}</p>
            <div className="mt-8 grid md:grid-cols-3 gap-6">
              {more.map((m) => <TLink key={m.id} href={L(locale, `/actualites/${m.slug}`)} className="bg-white p-6 group"><p className="t-label text-navy/60">{fmtDate(m.date, locale)}</p><h3 className="mt-2 text-navy t-h3 group-hover:text-blue transition-colors">{m.titre}</h3><span className="mt-3 inline-flex items-center gap-2 t-label text-blue">{dict.common.lire} <Arrow /></span></TLink>)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
