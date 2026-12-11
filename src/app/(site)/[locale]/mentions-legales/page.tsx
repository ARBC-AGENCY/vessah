import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Rich from '@/components/Rich'
import { getSite } from '@/lib/data'
import { getDict, isLocale } from '@/i18n'
type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: getDict(locale).legal.mentions } : {} }
export default async function Page({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const site = await getSite(locale)
  return (
    <section className="wrap pt-[calc(var(--header-h)+2rem)] pb-[var(--s-section)] max-w-3xl">
      <h1 className="text-navy t-h2">{getDict(locale).legal.mentions}</h1>
      <p className="mt-6 t-body text-ink/85">{site.affiliation}</p>
      <Rich data={site.mentionsLegales} className="mt-8" />
    </section>
  )
}
