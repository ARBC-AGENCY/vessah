import Link from 'next/link'
import { fr } from '@/i18n/fr'
export default function NotFound() {
  const d = fr.common
  return (
    <section data-theme="dark" className="bg-navy text-white min-h-[80vh] grid place-items-center text-center px-6 pt-24">
      <div>
        <p className="chip chip-blue">{d.page404}</p>
        <h1 className="mt-6 t-display">{d.titre404.replace('|', '')}<span className="it">{d.it404}</span>.</h1>
        <p className="mt-4 t-lead text-white/70">{d.texte404}</p>
        <Link href="/fr" className="btn btn-gold mt-8">{d.accueil404}</Link>
      </div>
    </section>
  )
}
