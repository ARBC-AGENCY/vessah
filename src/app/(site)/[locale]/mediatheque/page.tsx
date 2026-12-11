import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero'
import TLink from '@/components/TLink'
import { Reveal } from '@/components/Reveal'
import { Chip, Title } from '@/components/Title'
import { getAlbums, getVideos, img, fmtDate } from '@/lib/data'
import { VideoCard } from '@/components/VideoCard'
import { getDict, href as L, isLocale } from '@/i18n'

export const revalidate = 300
type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).mediatheque.titre, description: getDict(locale).mediatheque.desc }
}

export default async function Mediatheque({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDict(locale); const d = dict.mediatheque
  const [albums, videos] = await Promise.all([getAlbums(locale), getVideos(locale)])
  return (
    <>
      <PageHero chip={d.chip} title={d.heroTitre} it={d.heroIt} intro={d.intro} />
      {videos.docs.length > 0 && (
        <section data-theme="dark" className="bg-navy text-white">
          <div className="wrap section">
            <Reveal><Chip blue>{d.videosChip}</Chip><Title light it={d.videosIt} className="mt-7">{d.videosTitre}</Title></Reveal>
            <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.docs.map((v, i) => <Reveal key={v.id} delay={0.05 * (i % 3)}><VideoCard media={v} /></Reveal>)}
            </div>
          </div>
        </section>
      )}
      <section className="bg-ice">
        <div className="wrap section">
          <Reveal><Chip>{d.albumsChip}</Chip><Title it={d.albumsIt} className="mt-7">{d.albumsTitre}</Title></Reveal>
          {albums.docs.length === 0 && <p className="mt-8 text-mist">{d.vide}</p>}
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.docs.map((a, i) => {
              const c = img(a.couverture, 'card')
              return (
                <Reveal key={a.id} delay={0.05 * (i % 3)}>
                  <TLink href={L(locale, `/mediatheque/${a.slug}`)} className="group block relative aspect-[4/3] overflow-hidden bg-navy">
                    {c && <Image src={c.src} alt={c.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05] opacity-90" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-transparent" />
                    <div className="absolute bottom-0 p-6 text-white">
                      <p className="t-label text-gold">{fmtDate(a.date, locale)}{a.lieu ? ` · ${a.lieu}` : ''}</p>
                      <h2 className="mt-1 t-h3">{a.titre}</h2>
                      <p className="mt-1 text-white/70 t-small">{a.medias?.length || 0} {dict.common.medias}</p>
                    </div>
                  </TLink>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
