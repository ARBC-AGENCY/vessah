import type { CollectionConfig } from 'payload'
import { lexicalEditor, FixedToolbarFeature, HeadingFeature, LinkFeature } from '@payloadcms/richtext-lexical'
import { isAdmin, isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/lib/slug'
import { revalidateTag } from 'next/cache'

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Article', plural: 'Actualités' },
  admin: {
    useAsTitle: 'titre',
    group: 'Contenu',
    defaultColumns: ['titre', 'categorie', 'date', '_status', 'updatedAt'],
    livePreview: { url: ({ data }) => `${process.env.NEXT_PUBLIC_SERVER_URL}/actualites/${data?.slug}` },
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isAdmin },
  hooks: {
    afterChange: [() => { try { revalidateTag('articles') } catch {} }],
    afterDelete: [() => { try { revalidateTag('articles') } catch {} }],
  },
  fields: [
    { name: 'titre', type: 'text', required: true, maxLength: 140, localized: true },
    slugField('titre'),
    {
      name: 'categorie',
      type: 'select',
      required: true,
      defaultValue: 'actualite',
      options: [
        { label: 'Actualité', value: 'actualite' },
        { label: 'Communiqué', value: 'communique' },
        { label: 'Terrain', value: 'terrain' },
        { label: 'Le saviez-vous ?', value: 'saviez-vous' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'date', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar' } },
    { name: 'lieu', type: 'text', label: 'Lieu', admin: { position: 'sidebar' } },
    { name: 'couverture', type: 'upload', relationTo: 'media', required: true, label: 'Image de couverture' },
    { name: 'extrait', type: 'textarea', required: true, maxLength: 300, localized: true, label: 'Extrait (affiché dans les listes)' },
    {
      name: 'contenu',
      type: 'richText',
      required: true,
      localized: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          FixedToolbarFeature(),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
          LinkFeature({ enabledCollections: ['articles'] }),
        ],
      }),
    },
    { name: 'galerie', type: 'relationship', relationTo: 'media', hasMany: true, label: 'Galerie (optionnel)' },
    {
      name: 'sources',
      type: 'array',
      label: 'Sources',
      fields: [
        { name: 'titre', type: 'text', required: true },
        { name: 'url', type: 'text', validate: (v: unknown) => (!v || /^https:\/\/[^\s]+$/.test(String(v)) ? true : 'URL https:// requise') },
      ],
    },
  ],
}
