import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/access'
import { revalidateTag } from 'next/cache'

export const Site: GlobalConfig = {
  slug: 'site',
  label: 'Réglages du site',
  admin: { group: 'Administration' },
  access: { read: anyone, update: isStaff },
  hooks: { afterChange: [() => { try { revalidateTag('site') } catch {} }] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Accueil',
          fields: [
            { name: 'accroche', type: 'text', required: true, localized: true, defaultValue: 'Massangam, des actes, pas des promesses.' },
            { name: 'citation', type: 'textarea', localized: true, label: 'Citation du candidat (hero)' },
            {
              name: 'bandeaux',
              type: 'array',
              label: 'Phrases du bandeau jaune (défilent en boucle)',
              localized: true,
              maxRows: 8,
              fields: [
                { name: 'texte', type: 'text', required: true, maxLength: 80 },
                { name: 'italique', type: 'text', label: 'Mot en italique (doit figurer dans la phrase)', maxLength: 30 },
              ],
            },
            {
              name: 'chiffres',
              type: 'array',
              label: 'Chiffres clés (barre sous le hero)',
              localized: true,
              maxRows: 6,
              fields: [
                { name: 'valeur', type: 'text', required: true, maxLength: 12 },
                { name: 'label', type: 'text', required: true, maxLength: 60 },
                { name: 'source', type: 'text', label: 'Source (affichée au survol)' },
              ],
            },
          ],
        },
        {
          label: 'Contact & réseaux',
          fields: [
            { name: 'whatsapp', type: 'text', label: 'Numéro WhatsApp (format international, ex. 2376xxxxxxxx)', validate: (v: unknown) => (!v || /^\d{8,15}$/.test(String(v)) ? true : 'Chiffres uniquement') },
            { name: 'telephone', type: 'text' },
            { name: 'email', type: 'email' },
            { name: 'adresse', type: 'text' },
            { name: 'facebook', type: 'text', validate: urlOrEmpty },
            { name: 'instagram', type: 'text', validate: urlOrEmpty },
            { name: 'linkedin', type: 'text', validate: urlOrEmpty },
            { name: 'youtube', type: 'text', validate: urlOrEmpty },
            { name: 'tiktok', type: 'text', validate: urlOrEmpty },
          ],
        },
        {
          label: 'Mentions',
          fields: [
            { name: 'affiliation', type: 'textarea', localized: true, label: 'Mention d’affiliation (pied de page)', defaultValue: 'Site officiel de la campagne de Mohamed Vessah Kossovo, candidat aux élections municipales de Massangam du 7 février 2027. Responsable éditorial : équipe de campagne.' },
            { name: 'mentionsLegales', type: 'richText', localized: true },
            { name: 'confidentialite', type: 'richText', localized: true, label: 'Politique de confidentialité' },
          ],
        },
      ],
    },
  ],
}

function urlOrEmpty(v: unknown) {
  return !v || /^https:\/\/[^\s]+$/.test(String(v)) ? true : 'URL https:// requise'
}
