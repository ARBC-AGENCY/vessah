import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import '../globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Preloader from '@/components/motion/Preloader'
import SmoothScroll from '@/components/motion/SmoothScroll'
import PageTransition from '@/components/motion/PageTransition'
import { getSite } from '@/lib/data'
import { getDict, isLocale, locales, type Locale } from '@/i18n'

/**
 * Typography: the mockup uses Metropolis (sans) + Ogg Bold Italic (display cut) for the italic accents.
 * Metropolis is not on Google Fonts: drop its .woff2 files in src/fonts/ and point `sans` at them.
 * Until then Plus Jakarta Sans, self-hosted (no request to Google: CSP font-src 'self').
 */
const sans = localFont({
  src: [
    { path: '../../../fonts/plus-jakarta-sans-latin-wght-normal.woff2', weight: '200 800', style: 'normal' },
    { path: '../../../fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2', weight: '200 800', style: 'normal' },
  ],
  variable: '--font-sans', display: 'swap',
})
const ogg = localFont({
  src: [
    { path: '../../../fonts/Ogg-BoldItalic.otf', weight: '700', style: 'italic' },
    { path: '../../../fonts/Ogg-Medium.otf', weight: '500', style: 'normal' },
  ],
  variable: '--font-ogg', display: 'swap',
})

const url = process.env.NEXT_PUBLIC_SERVER_URL || 'https://mohamedvessah.org'
type P = { params: Promise<{ locale: string }> }

export const dynamicParams = false
export function generateStaticParams() { return locales.map((locale) => ({ locale })) }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const d = getDict(locale)
  return {
    metadataBase: new URL(url),
    title: { default: d.meta.title, template: '%s · Mohamed Vessah' },
    description: d.meta.description,
    alternates: { canonical: `/${locale}`, languages: { fr: '/fr', en: '/en', 'x-default': '/fr' } },
    openGraph: { type: 'website', locale: locale === 'fr' ? 'fr_CM' : 'en_CM', siteName: d.meta.title, images: ['/images/hero-cover.webp'] },
    robots: { index: true, follow: true },
    icons: { icon: '/icon.png' },
  }
}
export const viewport: Viewport = { themeColor: '#1d265a', width: 'device-width', initialScale: 1 }

export default async function LocaleLayout({ children, params }: { children: React.ReactNode } & P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const l = locale as Locale
  const [site, dict] = [await getSite(l), getDict(l)]
  return (
    <html lang={l} className={`${sans.variable} ${ogg.variable}`}>
      <body>
        <Preloader label={dict.common.preloader} />
        <SmoothScroll />
        <PageTransition>
          <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] bg-gold text-navy px-4 py-2">{dict.common.skip}</a>
          <Header dict={dict} locale={l} />
          <main id="contenu">{children}</main>
          <Footer site={site} dict={dict} locale={l} />
        </PageTransition>
      </body>
    </html>
  )
}
