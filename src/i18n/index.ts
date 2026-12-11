import { fr, type Dictionary } from './fr'
import { en } from './en'

export type Locale = 'fr' | 'en'
export const locales: Locale[] = ['fr', 'en']
export const defaultLocale: Locale = 'fr'
export const isLocale = (v: string): v is Locale => (locales as string[]).includes(v)
export const getDict = (l: Locale): Dictionary => (l === 'en' ? en : fr)
/** Prefix an internal path with the locale: href('en', '/parcours') → '/en/parcours' */
export const href = (l: Locale, path = '') => `/${l}${path === '/' ? '' : path}`
export type { Dictionary }

export const NAV_KEYS = [
  { path: '/', key: 'accueil' },
  { path: '/parcours', key: 'parcours' },
  { path: '/actions-citoyennes', key: 'actions' },
  { path: '/municipales-2027', key: 'municipales' },
  { path: '/actualites', key: 'actualites' },
  { path: '/mediatheque', key: 'mediatheque' },
  { path: '/documents-officiels', key: 'documents' },
] as const
