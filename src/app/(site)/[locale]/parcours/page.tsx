import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero'
import TLink from '@/components/TLink'
import { Reveal } from '@/components/Reveal'
import { Chip, Title, Arrow } from '@/components/Title'
import { getDict, href as L, isLocale } from '@/i18n'

type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).parcours.titre, description: getDict(locale).parcours.desc }
}

export default async function Parcours({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const d = getDict(locale).parcours
  return (
    <>
      <PageHero chip={d.chip} title={d.heroTitre} it={d.heroIt} intro={d.intro} image={{ src: '/images/cut-ivory.webp', alt: 'Mohamed Vessah', w: 1400, h: 1799 }} tall />

      <section className="bg-white">
        <div className="wrap section grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-24">
          <div className="hidden lg:block">
            <div className="sticky top-28 aspect-[4/5] relative overflow-hidden bg-ice">
              <Image src="/images/portrait-thinking.webp" alt="" fill sizes="40vw" className="object-cover object-top" />
            </div>
          </div>
          <ol className="space-y-12 lg:space-y-20">
            {d.chapitres.map((c, i) => (
              <Reveal as="li" key={c.t} delay={0.05} className="grid grid-cols-[48px_1fr] md:grid-cols-[64px_1fr] gap-4 border-t border-navy/10 pt-7">
                <span className="text-gold-deep font-extrabold text-xl md:text-2xl tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h2 className="t-h2 text-navy">{c.t}</h2>
                  <p className="mt-4 t-body text-ink/85 max-w-prose">{c.p}</p>
                  {i === 2 && <p className="it mt-4 text-navy t-h3">{d.citation}</p>}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-ice">
        <div className="wrap section">
          <Reveal>
            <Chip>{d.activitesChip}</Chip>
            <Title it={d.activitesIt} className="mt-7">{d.activitesTitre}</Title>
          </Reveal>
          <ul className="mt-10 flex flex-wrap gap-3">
            {d.activites.map((a, i) => <Reveal as="li" key={a} delay={0.04 * i} className="bg-white border border-navy/10 px-5 py-3 font-semibold text-navy t-small">{a}</Reveal>)}
          </ul>
          <Reveal delay={0.2} className="mt-12 flex flex-wrap gap-4">
            <TLink href={L(locale, '/actions-citoyennes')} className="btn btn-navy">{d.btnRealisations} <Arrow /></TLink>
            <TLink href={L(locale, '/mediatheque')} className="btn btn-outline text-navy">{d.btnMedia} <Arrow /></TLink>
          </Reveal>
        </div>
      </section>
    </>
  )
}
