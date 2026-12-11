import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import type { Media } from '@/payload-types'
import type { Locale } from '@/i18n'

export const payload = () => getPayload({ config })

/** Resolve an upload relation to a usable image src/alt (works for local + S3 storage). */
export function img(m: Media | number | string | null | undefined, size?: 'thumb' | 'card' | 'wide' | 'og') {
  if (!m || typeof m !== 'object') return null
  const s = size && m.sizes?.[size]?.url ? m.sizes[size] : null
  const base = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const rel = (u?: string | null) => (u && base && u.startsWith(base) ? u.slice(base.length) : u || '')
  return {
    src: rel(s?.url || m.url),
    width: s?.width || m.width || 1200,
    height: s?.height || m.height || 800,
    alt: m.alt || '',
  }
}

export const getSite = unstable_cache(
  async (locale: Locale = 'fr') => (await payload()).findGlobal({ slug: 'site', depth: 1, locale }),
  ['site'],
  { tags: ['site'], revalidate: 300 },
)

export const getProgramme = unstable_cache(
  async (locale: Locale = 'fr') => (await payload()).findGlobal({ slug: 'programme', depth: 0, locale }),
  ['programme'],
  { tags: ['programme'], revalidate: 300 },
)

export const getArticles = unstable_cache(
  async (locale: Locale = 'fr', limit = 12, page = 1) =>
    (await payload()).find({
      collection: 'articles',
      locale,
      where: { _status: { equals: 'published' } },
      sort: '-date',
      limit,
      page,
      depth: 1,
    }),
  ['articles'],
  { tags: ['articles'], revalidate: 120 },
)

export const getArticle = unstable_cache(
  async (locale: Locale, slug: string) =>
    (await payload())
      .find({ collection: 'articles', locale, where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1, depth: 2 })
      .then((r) => r.docs[0] ?? null),
  ['article'],
  { tags: ['articles'], revalidate: 120 },
)

export const getRealisations = unstable_cache(
  async (locale: Locale = 'fr') =>
    (await payload()).find({
      collection: 'realisations',
      locale,
      where: { _status: { equals: 'published' } },
      sort: '-date',
      limit: 200,
      depth: 1,
    }),
  ['realisations'],
  { tags: ['realisations'], revalidate: 300 },
)

export const getRealisation = unstable_cache(
  async (locale: Locale, slug: string) =>
    (await payload())
      .find({ collection: 'realisations', locale, where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1, depth: 2 })
      .then((r) => r.docs[0] ?? null),
  ['realisation'],
  { tags: ['realisations'], revalidate: 300 },
)

export const getDocuments = unstable_cache(
  async (locale: Locale = 'fr') => (await payload()).find({ collection: 'documents', locale, where: { public: { equals: true } }, sort: 'ordre', limit: 50 }),
  ['documents'],
  { tags: ['documents'], revalidate: 300 },
)

export const getAlbums = unstable_cache(
  async (locale: Locale = 'fr') => (await payload()).find({ collection: 'albums', locale, sort: '-date', limit: 100, depth: 1 }),
  ['albums'],
  { tags: ['albums', 'media'], revalidate: 300 },
)

export const getAlbum = unstable_cache(
  async (locale: Locale, slug: string) =>
    (await payload())
      .find({ collection: 'albums', locale, where: { slug: { equals: slug } }, limit: 1, depth: 2 })
      .then((r) => r.docs[0] ?? null),
  ['album'],
  { tags: ['albums', 'media'], revalidate: 300 },
)

export const getVideos = unstable_cache(
  async (locale: Locale = 'fr') => (await payload()).find({ collection: 'media', locale, where: { type: { equals: 'video' } }, sort: '-date', limit: 50 }),
  ['videos'],
  { tags: ['media'], revalidate: 300 },
)

export const fmtDate = (d?: string | null, locale: Locale = 'fr') =>
  d ? new Date(d).toLocaleDateString(locale === 'en' ? 'en-GB' : 'fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : ''
