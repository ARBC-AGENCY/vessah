import type { MetadataRoute } from 'next'
import { getAlbums, getArticles, getRealisations } from '@/lib/data'
import { locales } from '@/i18n'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'https://mohamedvessah.org'
  const out: MetadataRoute.Sitemap = []
  const [a, r, al] = await Promise.all([getArticles('fr', 500), getRealisations('fr'), getAlbums('fr')])
  for (const l of locales) {
    for (const p of ['', '/parcours', '/actions-citoyennes', '/municipales-2027', '/actualites', '/mediatheque', '/documents-officiels', '/rejoindre']) out.push({ url: `${base}/${l}${p}`, changeFrequency: 'weekly' })
    a.docs.forEach((d) => out.push({ url: `${base}/${l}/actualites/${d.slug}`, lastModified: d.updatedAt }))
    r.docs.forEach((d) => out.push({ url: `${base}/${l}/actions-citoyennes/${d.slug}`, lastModified: d.updatedAt }))
    al.docs.forEach((d) => out.push({ url: `${base}/${l}/mediatheque/${d.slug}`, lastModified: d.updatedAt }))
  }
  return out
}
