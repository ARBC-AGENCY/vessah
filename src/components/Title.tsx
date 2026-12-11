import type { ReactNode } from 'react'

/** Section title: bold sans with one italic Ogg word. <Title it="chez moi">Massangam, c’est |</Title> */
export function Title({ children, it, light, className = '', as: Tag = 'h2' }: { children: ReactNode; it?: string; light?: boolean; className?: string; as?: 'h1' | 'h2' }) {
  const color = light ? 'text-white' : 'text-navy'
  const size = Tag === 'h1' ? 't-display' : 't-h2'
  const body = typeof children === 'string' && it && children.includes('|')
    ? (() => { const [a, b] = children.split('|'); return (<>{a}<span className="it">{it}</span>{b}</>) })()
    : children
  return <Tag className={`${color} ${size} ${className}`}>{body}</Tag>
}

export function Chip({ children, blue }: { children: ReactNode; blue?: boolean }) {
  return <span className={`chip ${blue ? 'chip-blue' : ''}`}>{children}</span>
}

export function Arrow() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true"><path d="M1 6h15m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
  )
}
