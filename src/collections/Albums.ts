import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isStaff } from '@/access'
import { slugField } from '@/lib/slug'

export const Albums: CollectionConfig = {
  slug: 'albums',
  labels: { singular: 'Album (médiathèque)', plural: 'Albums (médiathèque)' },
  admin: { useAsTitle: 'titre', group: 'Contenu', defaultColumns: ['titre', 'date', 'updatedAt'] },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isAdmin },
  fields: [
    { name: 'titre', type: 'text', required: true, localized: true },
    slugField('titre'),
    { name: 'description', type: 'textarea', localized: true },
    { name: 'date', type: 'date', required: true, defaultValue: () => new Date().toISOString() },
    { name: 'lieu', type: 'text', label: 'Lieu / village' },
    { name: 'couverture', type: 'upload', relationTo: 'media', required: true, label: 'Image de couverture' },
    {
      name: 'medias',
      type: 'relationship',
      relationTo: 'media',
      hasMany: true,
      label: 'Photos et vidéos de l’album',
    },
  ],
}
