import type { Access, FieldAccess } from 'payload'

export type Role = 'admin' | 'editeur'

export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin'

export const isStaff: Access = ({ req: { user } }) =>
  user?.role === 'admin' || user?.role === 'editeur'

/** Public visitors only ever read *published* documents. Staff read everything. */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (user?.role === 'admin' || user?.role === 'editeur') return true
  return { _status: { equals: 'published' } }
}

export const anyone: Access = () => true
export const nobody: Access = () => false

export const isAdminField: FieldAccess = ({ req: { user } }) => user?.role === 'admin'
