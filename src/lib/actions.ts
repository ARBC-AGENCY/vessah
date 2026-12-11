'use server'
import { z } from 'zod'
import { payload } from './data'
import { rateLimit } from './ratelimit'
import { clean, clientIp, ipHash, verifyTurnstile } from './security'
import { notifyNewMessage } from './notify'

const phone = z.string().trim().regex(/^\+?[0-9 ]{8,16}$/, 'Numéro invalide').optional().or(z.literal(''))

const schema = z.object({
  type: z.enum(['rejoindre', 'idee', 'question', 'presse', 'contact']),
  nom: z.string().trim().min(2, 'Nom trop court').max(80),
  telephone: phone,
  email: z.string().trim().email('E-mail invalide').max(120).optional().or(z.literal('')),
  village: z.string().trim().max(60).optional().or(z.literal('')),
  priorite: z.string().trim().max(60).optional().or(z.literal('')),
  message: z.string().trim().min(5, 'Message trop court').max(2000),
  rappel: z.boolean().optional(),
  // honeypot: real users never fill it
  website: z.string().optional(),
  turnstile: z.string().optional(),
})

export type FormState = { ok: boolean; error?: string; fieldErrors?: Record<string, string> }

export async function envoyerMessage(_prev: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp()
  // 1) rate limit: 5 messages / 10 min / IP, and 30 / h global burst guard
  const rl = rateLimit(`msg:${ip}`, 5, 10 * 60 * 1000)
  const rlGlobal = rateLimit('msg:all', 300, 60 * 60 * 1000)
  if (!rl.ok || !rlGlobal.ok) return { ok: false, error: `Trop de messages. Réessayez dans ${rl.retryAfter || 60} s.` }

  // 2) validation
  const raw = Object.fromEntries(fd.entries())
  const parsed = schema.safeParse({ ...raw, rappel: raw.rappel === 'on' })
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] = i.message
    return { ok: false, error: 'Vérifiez les champs en rouge.', fieldErrors }
  }
  const d = parsed.data
  if (d.website) return { ok: true } // honeypot hit: pretend success, store nothing
  if (!d.telephone && !d.email && d.rappel) return { ok: false, error: 'Laissez un numéro ou un e-mail pour être recontacté.' }

  // 3) bot check
  if (!(await verifyTurnstile(d.turnstile, ip))) return { ok: false, error: 'Vérification anti-robot échouée. Rechargez la page.' }

  // 4) store (local API, access rules bypassed on purpose: the collection refuses public create)
  try {
    const p = await payload()
    const doc = await p.create({
      collection: 'messages',
      overrideAccess: true,
      data: {
        type: d.type,
        nom: clean(d.nom, 80),
        telephone: clean(d.telephone, 20),
        email: d.email || undefined,
        village: clean(d.village, 60),
        priorite: clean(d.priorite, 60),
        message: clean(d.message, 2000),
        rappel: Boolean(d.rappel),
        statut: 'nouveau',
        ipHash: ipHash(ip),
      },
    })
    notifyNewMessage(doc).catch(() => {})
    return { ok: true }
  } catch (e) {
    console.error('messages.create', e)
    return { ok: false, error: 'Une erreur est survenue. Réessayez ou écrivez-nous sur WhatsApp.' }
  }
}
