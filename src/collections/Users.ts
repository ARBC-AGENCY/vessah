import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField } from '@/access'

/**
 * Staff accounts only. There is NO public registration.
 * - Brute force: 5 attempts then 15 min lock.
 * - Sessions: 4 h, httpOnly + sameSite strict + secure cookies.
 * - Only admins can create/modify accounts or change a role.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: { useAsTitle: 'email', group: 'Administration' },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 4 * 60 * 60,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
    },
    verify: false,
  },
  access: {
    create: isAdmin,
    read: ({ req: { user } }) => (user?.role === 'admin' ? true : { id: { equals: user?.id } }),
    update: ({ req: { user } }) => (user?.role === 'admin' ? true : { id: { equals: user?.id } }),
    delete: isAdmin,
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'nom', type: 'text', required: true, label: 'Nom complet' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editeur',
      options: [
        { label: 'Administrateur', value: 'admin' },
        { label: 'Éditeur (articles, médias, documents)', value: 'editeur' },
      ],
      access: { create: isAdminField, update: isAdminField },
      saveToJWT: true,
    },
  ],
}
