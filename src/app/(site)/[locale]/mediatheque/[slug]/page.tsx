import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import TLink from '@/components/TLink'
import { Chip, Arrow } from '@/components/Title'
import { getAlbum, img, fmtDate } from '@/lib/data'
import { Lightbox } from '@/components/Lightbox'
import { VideoCard } from '@/components/VideoCard'
import type { Media } from '@/payload-types'
import { getDict, href as L, isLocale } from '@/i18n'

export const revalidate = 300
type P = { params: Promise<{ locale: string; slug: string }> }
const safe = (s: string) => /^[a-z0-9-]{1,80}$/.test(s)

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params
  const a = isLocale(locale) && safe(slug) ? await getAlbum(locale, slug) : null
  return a ? { title: `${a.titre} · ${getDict(locale as 'fr').mediatheque.titre}`, description: a.description || undefined } : {}
}

export default async function Album({ params }: P) {
  const { locale, slug } = await params
  if (!isLocale(locale) || !safe(slug)) notFound()
  const dict = getDict(locale); const d = dict.mediatheque
  const a = await getAlbum(locale, slug)
  if (!a) notFound()
  const medias = (a.medias || []).filter((m): m is Media => typeof m === 'object' && m !== null)
  const photos = medias.filter((m) => m.type !== 'video').map((m) => ({ ...img(m, 'wide')!, full: img(m)!.src, legende: m.legende || '' }))
  const videos = medias.filter((m) => m.type === 'video' || m.youtubeId)
  return (
    <article>
      <header data-theme="dark" className="bg-navy text-white">
        <div className="wrap pt-[calc(var(--header-h)+2.5rem)] pb-14 lg:pb-20">
          <Chip blue>{d.album}</Chip>
          <h1 className="mt-6 t-display max-w-4xl">{a.titre}</h1>
          <p className="mt-4 t-label text-white/70">{fmtDate(a.date, locale)}{a.lieu ? ` · ${a.lieu}` : ''} · {medias.length} {dict.common.medias}</p>
          {a.description && <p className="mt-5 t-lead text-white/80 max-w-2xl">{a.description}</p>}
        </div>
      </header>
      <div className="wrap section">
        {videos.length > 0 && <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">{videos.map((v) => <VideoCard key={v.id} media={v} dark={false} />)}</div>}
        <Lightbox photos={photos} labels={{ vide: d.videPhotos, agrandir: d.agrandir, prev: dict.common.precedente, next: dict.common.suivante, close: dict.common.fermer }} />
        <TLink href={L(locale, '/mediatheque')} className="btn btn-navy mt-12">{d.titre} <Arrow /></TLink>
      </div>
    </article>
  )
}
