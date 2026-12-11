import type { Field } from 'payload'

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80)

/** URL slug, generated from another field, strictly [a-z0-9-] (used in routes, so never trusted raw). */
export const slugField = (from: string): Field => ({
  name: 'slug',
  type: 'text',
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'Adresse de la page. Généré automatiquement.' },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        const base = value || data?.[from] || ''
        return slugify(String(base))
      },
    ],
  },
  validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]{1,80}$/.test(v) ? true : 'Slug invalide'),
})
