'use client'
import Link from 'next/link'
import type { ComponentProps, MouseEvent } from 'react'
import { useTransition } from './motion/PageTransition'

/** next/link that routes through the page-transition panel for internal navigation. */
export default function TLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const { navigate } = useTransition()
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    if (href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return
    e.preventDefault()
    navigate(href)
  }
  return <Link href={href} onClick={handle} {...rest} />
}
