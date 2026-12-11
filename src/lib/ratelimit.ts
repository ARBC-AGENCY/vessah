/**
 * Sliding-window rate limiter, in memory (per server instance).
 * Good for a single Node/Amplify instance; on Vercel serverless or several instances,
 * swap `store` for Upstash Redis (same interface) — see README "Sécurité".
 */
type Entry = { hits: number[]; }
const store = new Map<string, Entry>()

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const e = store.get(key) ?? { hits: [] }
  e.hits = e.hits.filter((t) => now - t < windowMs)
  if (e.hits.length >= limit) { store.set(key, e); return { ok: false, retryAfter: Math.ceil((windowMs - (now - e.hits[0])) / 1000) } }
  e.hits.push(now)
  store.set(key, e)
  if (store.size > 10_000) { // cheap GC
    for (const [k, v] of store) if (v.hits.every((t) => now - t > windowMs)) store.delete(k)
  }
  return { ok: true, retryAfter: 0 }
}
