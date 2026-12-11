import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/access'
import { revalidateTag } from 'next/cache'

/** Programme municipal : fiches projet (besoin → solution → résultats → conditions), cf. note §7.3. */
export const Programme: GlobalConfig = {
  slug: 'programme',
  label: 'Programme municipal',
  admin: { group: 'Contenu' },
  access: { read: anyone, update: isStaff },
  hooks: { afterChange: [() => { try { revalidateTag('programme') } catch {} }] },
  fields: [
    { name: 'titre', type: 'text', localized: true, defaultValue: 'Ce qu’il faut savoir pour voter en connaissance de cause' },
    { name: 'intro', type: 'textarea', localized: true },
    { name: 'engagement', type: 'textarea', localized: true, label: 'Phrase d’engagement (encadré)' },
    {
      name: 'axes',
      type: 'array',
      label: 'Axes du programme',
      localized: true,
      fields: [
        { name: 'titre', type: 'text', required: true },
        { name: 'icone', type: 'select', options: ['eau', 'route', 'sante', 'ecole', 'agriculture', 'emploi', 'sport', 'numerique'].map((v) => ({ label: v, value: v })) },
        { name: 'besoin', type: 'textarea', label: 'Le besoin identifié', required: true },
        { name: 'solution', type: 'textarea', label: 'La solution envisagée', required: true },
        { name: 'resultats', type: 'textarea', label: 'Les résultats attendus' },
        { name: 'conditions', type: 'textarea', label: 'Les conditions de réalisation' },
        { name: 'competenceCommunale', type: 'checkbox', label: 'Relève des compétences de la commune', defaultValue: true },
      ],
    },
    {
      name: 'competences',
      type: 'textarea',
      localized: true,
      label: 'Encadré « Ce que peut une commune »',
    },
  ],
}
