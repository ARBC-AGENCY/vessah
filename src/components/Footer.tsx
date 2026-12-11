import Image from 'next/image'
import TLink from './TLink'
import type { Site } from '@/payload-types'
import { href as L, NAV_KEYS, type Dictionary, type Locale } from '@/i18n'

const Icon = ({ d, label, href }: { d: string; label: string; href?: string | null }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="w-11 h-11 rounded-full bg-white/10 border border-white/15 text-white grid place-items-center transition-colors duration-500 hover:bg-gold hover:text-navy hover:border-gold">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={d} /></svg>
    </a>
  ) : null

export default function Footer({ site, dict, locale }: { site: Site; dict: Dictionary; locale: Locale }) {
  return (
    <footer data-theme="dark" className="bg-gradient-to-b from-navy to-royal text-white">
      <div className="wrap section grid gap-12 lg:grid-cols-[1.1fr_1fr_auto] items-center">
        <Image src="/images/logo-white.webp" alt="Vessah 27" width={1200} height={431} className="w-[min(380px,70%)] h-auto" />
        <p className="t-small text-white/75 max-w-md leading-relaxed">{site.affiliation}</p>
        <div className="flex gap-3">
          <Icon label="Facebook" href={site.facebook} d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.3H7.4V14h2.8v8h3.3z" />
          <Icon label="Instagram" href={site.instagram} d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8.2c-.1-1.5-.4-2.8-1.5-3.9S17.1 2.9 15.6 2.8C14 2.7 10 2.7 8.4 2.8 6.9 2.9 5.6 3.2 4.5 4.3S3.1 6.7 3 8.2c-.1 1.6-.1 5.6 0 7.2.1 1.5.4 2.8 1.5 3.9s2.4 1.4 3.9 1.5c1.6.1 5.6.1 7.2 0 1.5-.1 2.8-.4 3.9-1.5s1.4-2.4 1.5-3.9c.1-1.6.1-5.6 0-7.2zm-2 8.8a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4A3 3 0 0 1 5 17c-.5-1.2-.4-4-.4-5.3s-.1-4.1.4-5.3A3 3 0 0 1 6.7 4.7c1.2-.5 4-.4 5.3-.4s4.1-.1 5.3.4A3 3 0 0 1 19 6.4c.5 1.2.4 4 .4 5.3s.1 4.1-.4 5.3z" />
          <Icon label="LinkedIn" href={site.linkedin} d="M6.9 21H3.3V8.9h3.6V21zM5.1 7.3a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM21 21h-3.6v-5.9c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21H9.5V8.9H13v1.7c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.5 4.4 5.6V21z" />
          <Icon label="YouTube" href={site.youtube} d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.2zM9.7 15.1V8.9l6 3.1-6 3.1z" />
          <Icon label="TikTok" href={site.tiktok} d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z" />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap py-6 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-white/60">
          {NAV_KEYS.slice(1).map((n) => <TLink key={n.path} href={L(locale, n.path)} className="hover:text-white">{dict.nav[n.key]}</TLink>)}
          <TLink href={L(locale, '/rejoindre')} className="hover:text-white">{dict.footer.espace}</TLink>
          <TLink href={L(locale, '/mentions-legales')} className="hover:text-white">{dict.footer.mentions}</TLink>
          <TLink href={L(locale, '/confidentialite')} className="hover:text-white">{dict.footer.confidentialite}</TLink>
          <span className="ml-auto">© {new Date().getFullYear()} Mohamed Vessah · Massangam 2027</span>
        </div>
      </div>
    </footer>
  )
}
