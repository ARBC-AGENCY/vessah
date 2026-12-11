import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getArticles, getDocuments, getProgramme, getSite, img, fmtDate } from '@/lib/data'
import { Reveal, Words } from '@/components/Reveal'
import Counter from '@/components/Counter'
import Marquee from '@/components/Marquee'
import TLink from '@/components/TLink'
import { Title, Chip, Arrow } from '@/components/Title'
import { DocList } from '@/components/DocList'
import { getDict, href as L, isLocale } from '@/i18n'

export const revalidate = 120
type P = { params: Promise<{ locale: string }> }

export default async function Home({ params }: P) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const d = getDict(locale)
  const [site, prog, articles, docs] = await Promise.all([getSite(locale), getProgramme(locale), getArticles(locale, 3), getDocuments(locale)])
  const chiffres = site.chiffres?.length ? site.chiffres : []
  const [accrocheA, ...accrocheRest] = (site.accroche || '').split(',')
  const accrocheB = accrocheRest.join(',').trim()

  return (
    <>
      {/* ───────── HERO ─────────
          Desktop: the designer's composite (flag + portrait) full-bleed, copy on the dark right side.
          Mobile: portrait crop on top, copy on a navy block below (never over the face). */}
      <section data-theme="dark" className="bg-deep text-white pt-[var(--header-h)]">
        <div className="relative overflow-hidden lg:aspect-[1920/776] lg:min-h-[560px]">
          {/* mobile crop */}
          <div className="relative aspect-[4/4.6] sm:aspect-[4/3] lg:hidden">
            <Image src="/images/hero-cover.webp" alt="" fill priority sizes="100vw" className="object-cover object-[57%_top]" />
            <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/10 to-deep/30" />
          </div>
          {/* desktop full-bleed */}
          <Image src="/images/hero-cover.webp" alt="" fill priority sizes="100vw" className="hidden lg:block object-cover object-center" />
          <div className="hidden lg:block absolute inset-y-0 right-0 w-[45%] bg-gradient-to-l from-deep/60 to-transparent" />

          <div className="relative wrap lg:absolute lg:inset-0 lg:w-auto lg:mx-0 lg:px-0">
            <div className="py-10 lg:py-0 lg:absolute lg:left-[61%] lg:right-[6%] lg:top-1/2 lg:-translate-y-1/2 3xl:left-[60%] 3xl:right-[10%]">
              <h1 className="text-[clamp(26px,1.2rem+1.6vw,40px)] leading-[1.12]">
                <Words text={accrocheA + (accrocheB ? ',' : '')} className="block" />
                {accrocheB && <span className="text-gold-deep"><Words text={accrocheB} className="block" /></span>}
              </h1>
              {site.citation && (
                <Reveal delay={0.5}>
                  <p className="mt-6 t-small lg:text-[15px] leading-relaxed text-white/85 max-w-md">“ {site.citation} ”</p>
                  <p className="it mt-4 text-gold-deep text-2xl">Mohamed Vessah</p>
                </Reveal>
              )}
            </div>
          </div>
        </div>

        {/* stats: a slim, discreet bar */}
        {chiffres.length > 0 && (
          <div className="wrap relative lg:-mt-16 pb-8 lg:pb-10">
            <Reveal data-theme="light" className="bg-ice text-navy grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-6 px-6 lg:px-10 py-6 lg:py-7 lg:mx-[8%]" delay={0.2}>
              {chiffres.map((c, i) => (
                <div key={i} title={c.source || undefined} className="min-w-0">
                  <Counter value={c.valeur} className="block text-[clamp(24px,1.2rem+1.2vw,34px)] font-extrabold leading-none tracking-tight tabular-nums" />
                  <span className="mt-1.5 block text-blue font-semibold text-[12px] lg:text-[13px] leading-snug">{c.label}</span>
                </div>
              ))}
            </Reveal>
          </div>
        )}
      </section>

      {/* ───────── PARCOURS ───────── */}
      <section className="bg-white overflow-hidden">
        <div className="wrap grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <Reveal className="section max-w-xl order-2 lg:order-1">
            <Chip>{d.home.parcoursChip}</Chip>
            <Title it={d.home.parcoursIt} className="mt-7">{d.home.parcoursTitre}</Title>
            <p className="mt-7 t-lead text-ink/90">{d.home.parcoursP1}</p>
            <p className="mt-4 t-small text-mist leading-relaxed">{d.home.parcoursP2}</p>
            <TLink href={L(locale, '/parcours')} className="btn btn-blue mt-9">{d.common.lirePlus} <Arrow /></TLink>
          </Reveal>
          {/* portrait on a navy gradient panel, as in the mockup; the panel runs to the right edge of the viewport */}
          <div className="order-1 lg:order-2 relative -mx-[var(--gutter)] lg:mx-0 lg:-mr-[max(var(--gutter),calc((100vw-80rem)/2))] 3xl:-mr-[max(var(--gutter),calc((100vw-90rem)/2))]">
            <div className="relative bg-gradient-to-b from-[#0d1a3d] via-navy to-royal aspect-[4/4.4] sm:aspect-[4/3.4] lg:aspect-auto lg:h-full lg:min-h-[640px] xl:min-h-[720px]">
              <Image src="/images/cut-ivory.webp" alt={d.home.portraitAlt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-contain object-bottom p-[6%] pb-0" />
            </div>
          </div>
        </div>
      </section>

      {/* ───────── ACTIONS CITOYENNES ───────── */}
      <section className="bg-ice overflow-hidden">
        <div className="wrap section grid lg:grid-cols-[0.95fr_1.05fr] gap-12 lg:gap-20">
          <div className="order-2 lg:order-1">
            <Reveal className="relative aspect-[4/3] bg-white">
              <Image src="/images/portrait-thinking.webp" alt={d.home.portraitAlt} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover object-top" />
            </Reveal>
            <Reveal delay={0.15} className="mt-10">
              <ul className="space-y-4">
                {d.home.actionsQuotes.map((t) => (
                  <li key={t} className="flex gap-4 t-small font-semibold text-navy leading-snug">
                    <span className="it text-gold text-3xl leading-none -mt-1 shrink-0">//</span>{t}
                  </li>
                ))}
              </ul>
              <TLink href={L(locale, '/actions-citoyennes')} className="btn btn-gold mt-9">{d.home.actionsBtn} <Arrow /></TLink>
            </Reveal>
          </div>
          <div className="order-1 lg:order-2">
            <Reveal>
              <Chip>{d.home.actionsChip}</Chip>
              <Title it={d.home.actionsIt} className="mt-7">{d.home.actionsTitre}</Title>
              <p className="mt-7 t-body text-ink/80 max-w-xl">{d.home.actionsP1}</p>
              <p className="mt-4 t-body text-ink/80 max-w-xl">{d.home.actionsP2}</p>
            </Reveal>
            <Reveal delay={0.2} className="relative aspect-[16/10] mt-10">
              <Image src="/images/photo-market.webp" alt={d.home.marketAlt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────── MUNICIPALES 2027 ───────── */}
      <section data-theme="dark" className="relative bg-navy text-white overflow-hidden">
        <Image src="/images/muni-bg.webp" alt="" fill sizes="100vw" className="object-cover opacity-90" />
        <div className="wrap relative grid lg:grid-cols-[1fr_0.85fr] gap-6 lg:gap-10 items-end">
          <Reveal className="section max-w-xl">
            <Chip blue>{d.home.muniChip}</Chip>
            <Title light it={d.home.muniIt} className="mt-7">{d.home.muniTitre}</Title>
            <p className="mt-7 t-small text-white/80 leading-relaxed">{d.home.muniP1}</p>
            <p className="mt-4 t-small text-white/80 leading-relaxed">{d.home.muniP2}</p>
            {prog.engagement && <blockquote className="mt-8 bg-white text-navy p-6 lg:p-8 t-lead font-medium max-w-md">{prog.engagement}</blockquote>}
            <TLink href={L(locale, '/municipales-2027')} className="btn btn-gold mt-9">{d.home.muniBtn} <Arrow /></TLink>
          </Reveal>
          {/* portrait anchored to the right edge of the viewport, larger, bottom-aligned */}
          <div className="relative self-end h-[70vw] max-h-[460px] lg:h-auto lg:max-h-none lg:min-h-[680px] xl:min-h-[780px] -mr-[var(--gutter)] lg:-mr-[max(var(--gutter),calc((100vw-80rem)/2))] 3xl:-mr-[max(var(--gutter),calc((100vw-90rem)/2))]">
            <Image src="/images/portrait-wave.webp" alt={d.home.portraitAlt} width={1163} height={1274} sizes="(min-width:1024px) 48vw, 100vw" className="absolute bottom-0 right-0 h-full w-auto max-w-none object-contain object-bottom" />
          </div>
        </div>
      </section>

      {/* ───────── ACTUALITÉS ───────── */}
      <section className="bg-ice">
        <div className="wrap section">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Chip blue>{d.home.actuChip}</Chip>
              <Title it={d.home.actuIt} className="mt-7">{d.home.actuTitre}</Title>
            </div>
            <TLink href={L(locale, '/actualites')} className="btn btn-blue">{d.common.voirTout} <Arrow /></TLink>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {articles.docs.map((a, i) => {
              const im = img(a.couverture, 'card')
              return (
                <Reveal as="article" key={a.id} delay={0.1 * i} className="group">
                  <TLink href={L(locale, `/actualites/${a.slug}`)} className="block">
                    <p className="t-label text-navy">{fmtDate(a.date, locale)}</p>
                    <div className="relative aspect-[4/3] mt-3 overflow-hidden bg-white">
                      {im && <Image src={im.src} alt={im.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />}
                    </div>
                    <p className="mt-5 t-label text-navy/60">{d.actualites.categories[a.categorie] || a.categorie}</p>
                    <h3 className="mt-2 t-h3 text-navy">{a.titre}</h3>
                    <span className="btn btn-gold mt-5 !py-2.5 !px-4">{d.common.lirePlus} <Arrow /></span>
                  </TLink>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ───────── DOCUMENTS OFFICIELS ───────── */}
      <section data-theme="dark" className="bg-gradient-to-b from-navy to-royal text-white">
        <div className="wrap section">
          <Reveal>
            <Chip blue>{d.home.docsChip}</Chip>
            <Title light it={d.home.docsIt} className="mt-7">{d.home.docsTitre}</Title>
          </Reveal>
          <DocList docs={docs.docs} empty={d.home.docsVide} />
        </div>
      </section>

      <Marquee phrases={(site.bandeaux || []).map((b) => ({ texte: b.texte, italique: b.italique }))} />
    </>
  )
}
