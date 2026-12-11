'use client'
import { useActionState, useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { envoyerMessage, type FormState } from '@/lib/actions'

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void } } }

import type { Dictionary } from '@/i18n'
type Labels = Dictionary['rejoindre']['form']

const Field = ({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="block t-label text-navy/80 mb-2" id={`${name}-label`}>{label}</span>
    {children}
    {error && <span className="mt-1 block t-small text-red-600" role="alert">{error}</span>}
  </label>
)
const input = 'w-full bg-white border border-navy/15 px-4 py-3 t-body text-ink focus:border-blue focus:outline-none transition-colors'

export default function CitizenForm({ defaultType = 'idee', compact, labels: t, confHref }: { defaultType?: string; compact?: boolean; labels: Labels; confHref: string }) {
  const TYPES = Object.entries(t.types).map(([value, label]) => ({ value, label }))
  const [state, action, pending] = useActionState<FormState, FormData>(envoyerMessage, { ok: false })
  const [type, setType] = useState(defaultType)
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const tsRef = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const renderTurnstile = () => {
    if (!siteKey || !tsRef.current || !window.turnstile || widget.current) return
    widget.current = window.turnstile.render(tsRef.current, { sitekey: siteKey, theme: 'light', language: 'fr' })
  }
  useEffect(() => { renderTurnstile() })
  useEffect(() => { if (state.ok) formRef.current?.reset(); if (widget.current && window.turnstile) window.turnstile.reset(widget.current) }, [state])

  if (state.ok) {
    return (
      <div className="bg-navy text-white p-8 lg:p-10">
        <p className="it text-gold text-3xl">{t.merci}</p>
        <p className="mt-3 text-white/85">{t.merciTexte}</p>
      </div>
    )
  }

  return (
    <form ref={formRef} action={action} className="grid gap-5" noValidate>
      {siteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onLoad={renderTurnstile} />}
      <fieldset className="grid gap-2">
        <legend className="t-label text-navy/80 mb-2">{t.je}</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((o) => (
            <label key={o.value} className={`cursor-pointer px-4 py-2 t-small font-semibold border transition-colors duration-300 ${type === o.value ? 'bg-navy text-white border-navy' : 'border-navy/20 text-navy hover:border-navy'}`}>
              <input type="radio" name="type" value={o.value} checked={type === o.value} onChange={() => setType(o.value)} className="sr-only" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={`grid gap-5 ${compact ? '' : 'md:grid-cols-2'}`}>
        <Field label={t.nom} name="nom" error={state.fieldErrors?.nom}><input name="nom" required maxLength={80} autoComplete="name" className={input} /></Field>
        <Field label={t.village} name="village" error={state.fieldErrors?.village}><input name="village" maxLength={60} placeholder={t.villagePh} className={input} /></Field>
        <Field label={t.tel} name="telephone" error={state.fieldErrors?.telephone}><input name="telephone" inputMode="tel" maxLength={16} autoComplete="tel" placeholder="6xx xx xx xx" className={input} /></Field>
        <Field label={t.email} name="email" error={state.fieldErrors?.email}><input name="email" type="email" maxLength={120} autoComplete="email" className={input} /></Field>
      </div>

      {type === 'idee' && (
        <Field label={t.priorite} name="priorite">
          <select name="priorite" className={input} defaultValue="">
            <option value="">{t.choisir}</option>
            {t.priorites.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
      )}

      <Field label={t.message} name="message" error={state.fieldErrors?.message}>
        <textarea name="message" required minLength={5} maxLength={2000} rows={5} className={input} placeholder={type === 'rejoindre' ? t.phRejoindre : t.phLibre} />
      </Field>

      <label className="flex items-start gap-3 t-small text-ink/80">
        <input type="checkbox" name="rappel" className="mt-1 accent-blue" /> {t.rappel}
      </label>

      {/* honeypot: hidden from humans, filled by bots */}
      <div className="absolute -left-[9999px] top-0" aria-hidden="true"><label>Site web<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {siteKey && <div ref={tsRef} />}

      {state.error && <p className="t-small text-red-600 font-medium" role="alert">{state.error}</p>}
      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={pending} className="btn btn-gold disabled:opacity-60">{pending ? t.envoi : t.envoyer}</button>
        <span className="text-[12px] text-mist">{t.rgpd} <a href={confHref} className="underline">{t.confidentialite}</a></span>
      </div>
    </form>
  )
}
