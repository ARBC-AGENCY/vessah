import Image from 'next/image'
import { Chip, Title } from './Title'

/**
 * Inner-page hero: navy with the dotted map, title with one italic word, optional cut-out portrait
 * anchored to the bottom-right edge of the viewport (not the container), like the mockup.
 */
export default function PageHero({ chip, title, it, intro, image, tall }: { chip: string; title: string; it?: string; intro?: string; image?: { src: string; alt: string; w: number; h: number }; tall?: boolean }) {
  return (
    <section data-theme="dark" className="relative bg-navy text-white overflow-hidden">
      <Image src="/images/muni-bg.webp" alt="" fill sizes="100vw" className="object-cover opacity-80" />
      <div className={`wrap relative grid ${image ? 'lg:grid-cols-[1fr_0.8fr]' : ''} items-end gap-6 lg:gap-10`}>
        <div className={`pt-[calc(var(--header-h)+2.5rem)] pb-14 lg:pt-[calc(var(--header-h)+4rem)] ${tall ? 'lg:pb-28' : 'lg:pb-20'} max-w-2xl`}>
          <Chip blue>{chip}</Chip>
          <Title as="h1" light it={it} className="mt-7">{title}</Title>
          {intro && <p className="mt-6 t-lead text-white/80 max-w-xl">{intro}</p>}
        </div>
        {image && (
          <div className="relative self-end h-[52vw] max-h-[420px] lg:h-auto lg:max-h-none lg:min-h-[520px] xl:min-h-[600px] -mr-[var(--gutter)] lg:-mr-[max(var(--gutter),calc((100vw-80rem)/2))]">
            <Image src={image.src} alt={image.alt} width={image.w} height={image.h} sizes="(min-width:1024px) 45vw, 100vw" className="absolute bottom-0 right-0 h-full w-auto max-w-none object-contain object-bottom" priority />
          </div>
        )}
      </div>
    </section>
  )
}
