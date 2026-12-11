import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero'
import TLink from '@/components/TLink'
import { Reveal } from '@/components/Reveal'
import { Arrow } from '@/components/Title'
import { getArticles, img, fmtDate } from '@/lib/data'
import { getDict, href as L, isLocale } from '@/i18n'

export const revalidate = 120
type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).actualites.titre, description: getDict(locale).actualites.desc }
}

export default async function Actualites({ params, searchParams }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDict(locale); const d = dict.actualites
  const { page: p } = await searchParams
  const page = Math.max(1, Math.min(50, parseInt(p || '1', 10) || 1))
  const res = await getArticles(locale, 12, page)
  return (
    <>
      <PageHero chip={d.chip} title={d.heroTitre} it={d.heroIt} intro={d.intro} />
      <section className="bg-ice">
        <div className="wrap section">
          {res.docs.length === 0 && <p className="text-mist">{d.vide}</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {res.docs.map((a, i) => {
              const im = img(a.couverture, 'card')
              return (
                <Reveal as="article" key={a.id} delay={0.06 * (i % 3)} className="group bg-white">
                  <TLink href={L(locale, `/actualites/${a.slug}`)} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      {im && <Image src={im.src} alt={im.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />}
                      <span className="absolute top-4 left-4 chip chip-blue !py-1">{d.categories[a.categorie] || a.categorie}</span>
                    </div>
                    <div className="p-6">
                      <p className="t-label text-navy/60">{fmtDate(a.date, locale)}{a.lieu ? ` · ${a.lieu}` : ''}</p>
                      <h2 className="mt-2 t-h3 text-navy">{a.titre}</h2>
                      <p className="mt-3 t-small text-mist line-clamp-3">{a.extrait}</p>
                      <span className="mt-5 inline-flex items-center gap-2 t-label text-blue">{dict.common.lire} <Arrow /></span>
                    </div>
                  </TLink>
                </Reveal>
              )
            })}
          </div>
          {res.totalPages > 1 && (
            <nav className="mt-12 flex justify-center gap-2" aria-label="Pagination">
              {Array.from({ length: res.totalPages }).map((_, i) => (
                <a key={i} href={L(locale, `/actualites?page=${i + 1}`)} className={`w-10 h-10 grid place-items-center font-bold ${page === i + 1 ? 'bg-navy text-white' : 'bg-white text-navy'}`}>{i + 1}</a>
              ))}
            </nav>
          )}
        </div>
      </section>
    </>
  )
}
