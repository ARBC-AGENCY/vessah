import type { CollectionConfig } from 'payload'
import { isAdmin, isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/lib/slug'
import { revalidateTag } from 'next/cache'

export const SECTEURS = [
  { label: 'Santé', value: 'sante' },
  { label: 'Éducation & bourses', value: 'education' },
  { label: 'Accès à l’eau', value: 'eau' },
  { label: 'Routes & infrastructures', value: 'infrastructures' },
  { label: 'Emploi & entrepreneuriat', value: 'emploi' },
  { label: 'Agriculture', value: 'agriculture' },
  { label: 'Sport & jeunesse', value: 'sport' },
  { label: 'Action sociale', value: 'social' },
  { label: 'Numérique', value: 'numerique' },
  { label: 'État civil', value: 'etat-civil' },
]

/** Fiche réalisation = the exact template asked in the note conceptuelle (§2.4). */
export const Realisations: CollectionConfig = {
  slug: 'realisations',
  labels: { singular: 'Réalisation', plural: 'Réalisations' },
  admin: { useAsTitle: 'titre', group: 'Contenu', defaultColumns: ['titre', 'secteur', 'village', 'etat', '_status'] },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isAdmin },
  hooks: {
    afterChange: [() => { try { revalidateTag('realisations') } catch {} }],
    afterDelete: [() => { try { revalidateTag('realisations') } catch {} }],
  },
  fields: [
    { name: 'titre', type: 'text', required: true, maxLength: 140, localized: true },
    slugField('titre'),
    { name: 'secteur', type: 'select', required: true, options: SECTEURS, admin: { position: 'sidebar' } },
    { name: 'village', type: 'text', required: true, admin: { position: 'sidebar' } },
    { name: 'date', type: 'date', required: true, admin: { position: 'sidebar', description: 'Mois et année' } },
    {
      name: 'etat',
      type: 'select',
      required: true,
      defaultValue: 'achevee',
      options: [
        { label: 'Achevée', value: 'achevee' },
        { label: 'En cours', value: 'en-cours' },
        { label: 'Projetée', value: 'projetee' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'beneficiaires', type: 'text', label: 'Nombre de bénéficiaires (vérifié)' },
    { name: 'resume', type: 'textarea', required: true, maxLength: 400, localized: true, label: 'Résumé' },
    { name: 'description', type: 'richText', localized: true },
    { name: 'photos', type: 'relationship', relationTo: 'media', hasMany: true },
    {
      name: 'temoignages',
      type: 'array',
      fields: [
        { name: 'nom', type: 'text', required: true },
        { name: 'qualite', type: 'text', label: 'Qualité (ex. chef de village, bénéficiaire)' },
        { name: 'texte', type: 'textarea', required: true, maxLength: 600 },
        { name: 'autorise', type: 'checkbox', label: 'Autorisation de publication signée', required: true },
      ],
    },
    {
      name: 'sources',
      type: 'array',
      label: 'Justificatifs et sources',
      fields: [
        { name: 'titre', type: 'text', required: true },
        { name: 'url', type: 'text', validate: (v: unknown) => (!v || /^https:\/\/[^\s]+$/.test(String(v)) ? true : 'URL https:// requise') },
        { name: 'fichier', type: 'relationship', relationTo: 'documents' },
      ],
    },
  ],
}
