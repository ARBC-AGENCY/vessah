import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero'
import { getRealisations, img } from '@/lib/data'
import { RealisationsGrid } from '@/components/RealisationsGrid'
import { getDict, isLocale } from '@/i18n'

export const revalidate = 300
type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).actions.titre, description: getDict(locale).actions.desc }
}

export default async function Actions({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const d = getDict(locale).actions
  const res = await getRealisations(locale)
  const items = res.docs.map((r) => ({
    id: String(r.id), slug: r.slug!, titre: r.titre, secteur: r.secteur, village: r.village, etat: r.etat, date: r.date, resume: r.resume, beneficiaires: r.beneficiaires || null,
    photo: (() => { const i = img(r.photos?.[0], 'card'); return i ? { src: i.src, alt: i.alt } : null })(),
  }))
  return (
    <>
      <PageHero chip={d.chip} title={d.heroTitre} it={d.heroIt} intro={d.intro} image={{ src: '/images/cut-thinking.webp', alt: 'Mohamed Vessah', w: 1600, h: 1545 }} />
      <section className="bg-ice">
        <div className="wrap section">
          <RealisationsGrid items={items} locale={locale} labels={{ tous: d.tous, tousVillages: d.tousVillages, filtrer: d.filtrerVillage, un: d.realisation, plusieurs: d.realisations, vide: d.vide, benef: getDict(locale).common.beneficiaires, etat: d.etat, secteurs: d.secteurs }} />
        </div>
      </section>
    </>
  )
}
