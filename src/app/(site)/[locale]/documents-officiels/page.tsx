import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero'
import { DocList } from '@/components/DocList'
import { getDocuments } from '@/lib/data'
import { getDict, isLocale } from '@/i18n'

export const revalidate = 300
type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).documents.titre, description: getDict(locale).documents.desc }
}

export default async function Docs({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDict(locale); const d = dict.documents
  const docs = await getDocuments(locale)
  return (
    <>
      <PageHero chip={d.chip} title={d.heroTitre} it={d.heroIt} intro={d.intro} />
      <section data-theme="dark" className="bg-gradient-to-b from-navy to-royal text-white"><div className="wrap pb-[var(--s-section)] pt-2"><DocList docs={docs.docs} empty={dict.home.docsVide} /></div></section>
    </>
  )
}
