import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isStaff } from '@/access'

/**
 * Photos & videos of the médiathèque and of every article/réalisation.
 * Security: strict MIME allow-list, 25 MB images / 200 MB video, SVG refused
 * (SVG can carry scripts), images re-encoded by sharp (strips metadata + any payload).
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: { group: 'Contenu', defaultColumns: ['filename', 'alt', 'type', 'album', 'updatedAt'] },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isAdmin },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm'],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    focalPoint: true,
    imageSizes: [
      { name: 'thumb', width: 480, height: 360, position: 'centre' },
      { name: 'card', width: 960, height: undefined },
      { name: 'wide', width: 1600, height: undefined },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    adminThumbnail: 'thumb',
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        const size = req.file?.size ?? 0
        const mime = req.file?.mimetype ?? ''
        const limit = mime.startsWith('video/') ? 200 * 1024 * 1024 : 25 * 1024 * 1024
        if (size > limit) throw new Error('Fichier trop volumineux (max 25 Mo image / 200 Mo vidéo).')
        if (data && mime) data.type = mime.startsWith('video/') ? 'video' : 'photo'
        return data
      },
    ],
  },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true, label: 'Description (texte alternatif)' },
    { name: 'legende', type: 'text', localized: true, label: 'Légende' },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Photo', value: 'photo' },
        { label: 'Vidéo', value: 'video' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'album', type: 'relationship', relationTo: 'albums', admin: { position: 'sidebar' } },
    { name: 'date', type: 'date', admin: { position: 'sidebar' } },
    { name: 'lieu', type: 'text', label: 'Lieu / village', admin: { position: 'sidebar' } },
    {
      name: 'youtubeId',
      type: 'text',
      label: 'ID YouTube (si la vidéo est hébergée sur YouTube)',
      admin: { description: 'Ex. dQw4w9WgXcQ. Laisser vide si le fichier vidéo est téléversé ici.' },
      validate: (v: unknown) => (!v || /^[\w-]{6,20}$/.test(String(v)) ? true : 'ID YouTube invalide'),
    },
  ],
}
