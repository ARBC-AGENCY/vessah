import { createHash } from 'crypto'
import { headers } from 'next/headers'

/** Client IP behind Cloudflare / Vercel / Amplify, falling back to x-forwarded-for. */
export async function clientIp() {
  const h = await headers()
  return (h.get('cf-connecting-ip') || h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || '0.0.0.0').trim()
}

/** One-way, salted fingerprint: lets us detect abuse without storing the IP itself (RGPD-friendly). */
export function ipHash(ip: string) {
  return createHash('sha256').update(`${process.env.PAYLOAD_SECRET}:${ip}`).digest('hex').slice(0, 24)
}

/** Verify a Cloudflare Turnstile token. If no secret is configured (dev), skip but log. */
export async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) { if (process.env.NODE_ENV === 'production') console.warn('TURNSTILE_SECRET_KEY manquant : formulaires non protégés'); return true }
  if (!token) return false
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret, response: token, remoteip: ip }),
      cache: 'no-store',
    })
    const j = (await r.json()) as { success: boolean }
    return j.success === true
  } catch { return false }
}

/** Strip control characters and collapse whitespace; content is stored as plain text and rendered escaped by React. */
export const clean = (s: unknown, max = 2000) =>
  String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\s{3,}/g, '\n\n').trim().slice(0, max)
