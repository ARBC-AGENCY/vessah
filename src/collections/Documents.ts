import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isStaff } from '@/access'

/** Documents officiels à télécharger (PDF uniquement, 30 Mo max). */
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document officiel', plural: 'Documents officiels' },
  admin: { useAsTitle: 'titre', group: 'Contenu', defaultColumns: ['titre', 'ordre', 'public', 'updatedAt'] },
  access: {
    read: ({ req: { user } }) => (user ? true : { public: { equals: true } }),
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  upload: {
    staticDir: 'media/documents',
    mimeTypes: ['application/pdf'],
    disableLocalStorage: false,
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        const size = req.file?.size ?? 0
        if (size > 30 * 1024 * 1024) throw new Error('PDF trop volumineux (max 30 Mo).')
        return data
      },
    ],
  },
  fields: [
    { name: 'titre', type: 'text', required: true, maxLength: 120, localized: true },
    { name: 'description', type: 'text', maxLength: 160, localized: true, label: 'Sous-titre (une ligne)' },
    { name: 'ordre', type: 'number', defaultValue: 10, admin: { position: 'sidebar' } },
    { name: 'public', type: 'checkbox', defaultValue: true, label: 'Visible sur le site', admin: { position: 'sidebar' } },
    { name: 'miseEnAvant', type: 'checkbox', defaultValue: false, label: 'Mettre en avant (bandeau image)', admin: { position: 'sidebar' } },
  ],
}

export { anyone }
