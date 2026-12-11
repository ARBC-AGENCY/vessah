import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero'
import CitizenForm from '@/components/CitizenForm'
import { Reveal } from '@/components/Reveal'
import { getSite } from '@/lib/data'
import { getDict, href as L, isLocale } from '@/i18n'

type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).rejoindre.titre, description: getDict(locale).rejoindre.desc }
}

export default async function Rejoindre({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const d = getDict(locale).rejoindre
  const site = await getSite(locale)
  const wa = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(locale === 'en' ? 'Hello, I would like to join Mohamed Vessah’s campaign.' : 'Bonjour, je souhaite rejoindre la campagne de Mohamed Vessah.')}` : null
  return (
    <>
      <PageHero chip={d.chip} title={d.heroTitre} it={d.heroIt} intro={d.intro} image={{ src: '/images/portrait-wave.webp', alt: 'Mohamed Vessah', w: 1600, h: 1653 }} />
      <section className="bg-ice">
        <div className="wrap section grid lg:grid-cols-[1fr_360px] gap-10 lg:gap-16 items-start">
          <Reveal className="bg-white p-6 lg:p-10 shadow-[0_30px_60px_-40px_rgba(21,27,49,.35)]"><CitizenForm defaultType="rejoindre" labels={d.form} confHref={L(locale, '/confidentialite')} /></Reveal>
          <Reveal delay={0.15} className="space-y-6 lg:sticky lg:top-28">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="block bg-navy text-white p-7 transition-colors duration-500 hover:bg-royal">
                <p className="t-label text-gold">{d.waKick}</p>
                <p className="mt-2 t-h3 font-bold">{d.waTitre}</p>
                <p className="mt-1 text-white/70 t-small">+{site.whatsapp}</p>
              </a>
            )}
            <div className="bg-white p-7">
              <p className="t-label text-navy/70">{d.coord}</p>
              {site.email && <p className="mt-3 text-navy font-semibold">{site.email}</p>}
              {site.telephone && <p className="mt-1 text-navy font-semibold">{site.telephone}</p>}
              {site.adresse && <p className="mt-1 text-mist t-small">{site.adresse}</p>}
              <p className="mt-5 t-small text-mist">{d.officiel}</p>
            </div>
            <div className="bg-white p-7">
              <p className="t-label text-navy/70">{d.comment}</p>
              <ol className="mt-3 space-y-3 t-small text-ink/80 list-decimal pl-5">{d.etapes.map((e) => <li key={e}>{e}</li>)}</ol>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
