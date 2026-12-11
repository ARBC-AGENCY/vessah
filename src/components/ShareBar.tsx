'use client'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

/** WhatsApp first (Cameroon), then Facebook, then copy link. */
export default function ShareBar({ title, labels }: { title: string; labels: { partager: string; copier: string; copie: string } }) {
  const path = usePathname()
  const [copied, setCopied] = useState(false)
  const base = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const url = base + path
  const t = encodeURIComponent(title), u = encodeURIComponent(url)
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch {} }
  const cls = 'flex items-center justify-between px-4 py-3 bg-white border border-navy/10 text-[13px] font-bold uppercase tracking-wider text-navy hover:border-navy transition-colors'
  return (
    <div className="space-y-2">
      <p className="t-label text-navy/60">{labels.partager}</p>
      <a className={cls} href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer">WhatsApp <span>→</span></a>
      <a className={cls} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">Facebook <span>→</span></a>
      <button className={cls + ' w-full'} onClick={copy}>{copied ? labels.copie : labels.copier} <span>⧉</span></button>
    </div>
  )
}
