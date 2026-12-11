import type { CollectionConfig } from 'payload'
import { isAdmin, isStaff, nobody } from '@/access'

/**
 * Citizen messages (contact form, "rejoindre la campagne", ideas / worries).
 * - NOT creatable through the public REST API: only the server action (src/lib/actions.ts)
 *   inserts here after validation + Turnstile + rate limit, using overrideAccess.
 * - Readable by staff only. Never exposed on the site.
 */
export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Message citoyen', plural: 'Messages citoyens' },
  admin: {
    useAsTitle: 'nom',
    group: 'Espace citoyen',
    defaultColumns: ['nom', 'type', 'village', 'statut', 'createdAt'],
    description: 'Messages reçus via les formulaires du site. Marquez-les "rappelé" ou "traité" au fur et à mesure.',
  },
  access: { read: isStaff, create: nobody, update: isStaff, delete: isAdmin },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Rejoindre la campagne', value: 'rejoindre' },
        { label: 'Idée / préoccupation', value: 'idee' },
        { label: 'Question au candidat', value: 'question' },
        { label: 'Presse', value: 'presse' },
        { label: 'Contact', value: 'contact' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'statut',
      type: 'select',
      defaultValue: 'nouveau',
      options: [
        { label: 'Nouveau', value: 'nouveau' },
        { label: 'Lu', value: 'lu' },
        { label: 'À rappeler', value: 'a-rappeler' },
        { label: 'Rappelé', value: 'rappele' },
        { label: 'Traité', value: 'traite' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'nom', type: 'text', required: true, maxLength: 80 },
    { name: 'telephone', type: 'text', maxLength: 20 },
    { name: 'email', type: 'email' },
    { name: 'village', type: 'text', maxLength: 60 },
    { name: 'priorite', type: 'text', maxLength: 60, label: 'Priorité choisie (sondage)' },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000 },
    { name: 'rappel', type: 'checkbox', label: 'Souhaite être recontacté', defaultValue: false },
    { name: 'noteInterne', type: 'textarea', label: 'Note interne (équipe)' },
    { name: 'ipHash', type: 'text', admin: { readOnly: true, position: 'sidebar', description: 'Empreinte anonymisée (anti-abus)' } },
  ],
}
