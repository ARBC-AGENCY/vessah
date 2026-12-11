import type { Message } from '@/payload-types'

/** E-mail the team when a message arrives (Resend). Silent no-op if not configured. */
export async function notifyNewMessage(m: Message) {
  const to = process.env.NOTIFY_EMAIL
  const key = process.env.RESEND_API_KEY
  if (!to || !key) return
  const base = process.env.NEXT_PUBLIC_SERVER_URL
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: 'Site Vessah 27 <site@mohamedvessah.org>',
      to,
      subject: `[Site] Nouveau message (${m.type}) — ${m.nom}${m.village ? ' · ' + m.village : ''}`,
      text: `Nom : ${m.nom}\nTéléphone : ${m.telephone || '-'}\nE-mail : ${m.email || '-'}\nVillage : ${m.village || '-'}\nPriorité : ${m.priorite || '-'}\nRappel souhaité : ${m.rappel ? 'oui' : 'non'}\n\n${m.message}\n\nTraiter : ${base}/admin/collections/messages/${m.id}`,
    }),
  })
}
