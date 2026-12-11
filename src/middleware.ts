import { NextRequest, NextResponse } from 'next/server'

/**
 * Edge guard in front of the admin and the API.
 * - Login brute force: 10 attempts / 15 min / IP on /api/users/login (Payload also locks the account after 5).
 * - The public API only serves what the site needs: everything else is refused before touching Payload.
 * - Admin and API responses are never cached by intermediaries.
 * - Optional IP allow-list for /admin (ADMIN_ALLOWED_IPS="1.2.3.4,5.6.7.8") for the campaign office / VPN.
 */
const buckets = new Map<string, number[]>()
const limited = (key: string, limit: number, windowMs: number) => {
  const now = Date.now()
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  hits.push(now)
  buckets.set(key, hits)
  return hits.length > limit
}

const PUBLIC_READ = /^\/api\/(articles|realisations|media|albums|documents|globals\/(site|programme))(\/|$|\?)/
const AUTH = /^\/api\/users\/(login|logout|me|refresh-token|forgot-password|reset-password)$/

const LOCALE_RE = /^\/(fr|en)(\/|$)/

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const isAdmin = pathname.startsWith('/admin')
  const isApi = pathname.startsWith('/api')

  // Locale routing: "/" → /fr, "/parcours" → /fr/parcours (rewrite, URL kept clean), "/en/..." served as is.
  if (!isAdmin && !isApi) {
    if (pathname === '/') return NextResponse.redirect(new URL('/fr', req.url))
    if (!LOCALE_RE.test(pathname)) {
      const url = req.nextUrl.clone(); url.pathname = `/fr${pathname}`
      return NextResponse.rewrite(url)
    }
    return NextResponse.next()
  }

  const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'

  if (isAdmin) {
    const allow = process.env.ADMIN_ALLOWED_IPS?.split(',').map((s) => s.trim()).filter(Boolean)
    if (allow?.length && !allow.includes(ip)) return new NextResponse('Accès restreint', { status: 403 })
  }

  if (isApi) {
    const method = req.method
    if (pathname === '/api/users/login' && method === 'POST' && limited(`login:${ip}`, 10, 15 * 60 * 1000)) {
      return NextResponse.json({ errors: [{ message: 'Trop de tentatives. Réessayez plus tard.' }] }, { status: 429 })
    }
    if (limited(`api:${ip}`, 240, 60 * 1000)) return new NextResponse('Too many requests', { status: 429 })

    const hasSession = req.cookies.has('payload-token')
    // Unauthenticated visitors may only GET the public collections and call the auth endpoints.
    if (!hasSession && !AUTH.test(pathname)) {
      if (method !== 'GET' || !PUBLIC_READ.test(pathname)) return new NextResponse('Forbidden', { status: 403 })
    }
    // Forgot/reset password are disabled: the admin resets passwords from the dashboard.
    if (/forgot-password|reset-password|unlock/.test(pathname)) return new NextResponse('Forbidden', { status: 403 })
  }

  const res = NextResponse.next()
  if (isAdmin || isApi) {
    res.headers.set('Cache-Control', 'no-store, max-age=0')
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }
  return res
}

export const config = { matcher: ['/((?!_next|images|icon.png|robots.txt|sitemap.xml|favicon.ico).*)'] }
