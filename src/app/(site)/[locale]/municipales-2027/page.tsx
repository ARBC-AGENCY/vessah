import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero'
import TLink from '@/components/TLink'
import { Reveal } from '@/components/Reveal'
import { Chip, Title, Arrow } from '@/components/Title'
import { Axes } from '@/components/Axes'
import { getProgramme } from '@/lib/data'
import { getDict, href as L, isLocale } from '@/i18n'

export const revalidate = 300
type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).municipales.titre, description: getDict(locale).municipales.desc }
}

export default async function Municipales({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const d = getDict(locale).municipales
  const prog = await getProgramme(locale)
  const hasIt = prog.titre?.includes(d.heroIt2)
  return (
    <>
      <PageHero chip={d.chip} title={hasIt ? prog.titre!.replace(d.heroIt2, '|') : d.heroTitre} it={hasIt ? d.heroIt2 : d.heroIt} intro={prog.intro || undefined} image={{ src: '/images/portrait-wave.webp', alt: 'Mohamed Vessah', w: 1152, h: 1274 }} tall />
      <section className="bg-white">
        <div className="wrap section">
          {prog.engagement && (
            <Reveal className="bg-ice p-7 lg:p-12 max-w-3xl">
              <p className="it text-navy t-h2 leading-snug">{prog.engagement}</p>
              <p className="mt-4 t-label text-blue">Mohamed Vessah</p>
            </Reveal>
          )}
          <Reveal className="mt-[var(--s-block)]">
            <Chip blue>{d.progChip}</Chip>
            <Title it={d.progIt} className="mt-7">{d.progTitre}</Title>
            <p className="mt-5 t-body text-mist max-w-xl">{d.progIntro}</p>
          </Reveal>
          <Axes axes={prog.axes || []} labels={{ vide: d.vide, competence: d.competence, besoin: d.besoin, solution: d.solution, resultats: d.resultats, conditions: d.conditions }} />
          {prog.competences && (
            <Reveal className="mt-[var(--s-block)] border-l-4 border-gold pl-6 max-w-3xl">
              <p className="t-label text-navy/70">{d.competencesTitre}</p>
              <p className="mt-3 t-body text-ink/85 whitespace-pre-line">{prog.competences}</p>
            </Reveal>
          )}
          <Reveal className="mt-[var(--s-block)] flex flex-wrap gap-4">
            <TLink href={L(locale, '/documents-officiels')} className="btn btn-navy">{d.btnManifeste} <Arrow /></TLink>
            <TLink href={L(locale, '/rejoindre')} className="btn btn-gold">{d.btnAvis} <Arrow /></TLink>
          </Reveal>
        </div>
      </section>
    </>
  )
}
