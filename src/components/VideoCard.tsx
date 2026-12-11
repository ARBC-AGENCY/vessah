import type { Media } from '@/payload-types'
import { img } from '@/lib/data'

/** YouTube (privacy-enhanced embed) or self-hosted MP4. No third-party player scripts. */
export function VideoCard({ media, dark = true }: { media: Media; dark?: boolean }) {
  return (
    <figure className={`${dark ? 'bg-white/5' : 'bg-ice'} p-3`}>
      <div className="relative aspect-video bg-black">
        {media.youtubeId ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(media.youtubeId)}`} title={media.alt} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 w-full h-full" />
        ) : (
          <video src={img(media)?.src || undefined} controls preload="metadata" playsInline className="absolute inset-0 w-full h-full" />
        )}
      </div>
      <figcaption className={`mt-3 text-sm ${dark ? 'text-white/85' : 'text-navy'}`}>{media.legende || media.alt}</figcaption>
    </figure>
  )
}
