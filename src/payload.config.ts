import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Albums } from './collections/Albums'
import { Articles } from './collections/Articles'
import { Realisations } from './collections/Realisations'
import { Documents } from './collections/Documents'
import { Messages } from './collections/Messages'
import { Site } from './globals/Site'
import { Programme } from './globals/Programme'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
const dbUri = process.env.DATABASE_URI || 'file:./vessah.db'
const useS3 = Boolean(process.env.S3_BUCKET)

export default buildConfig({
  serverURL,
  localization: { locales: [{ label: 'Français', code: 'fr' }, { label: 'English', code: 'en' }], defaultLocale: 'fr', fallback: true },
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Vessah 27', description: 'Administration du site Mohamed Vessah', icons: [{ url: '/icon.png' }] },
    theme: 'light',
    components: {
      graphics: { Logo: '@/components/admin/Logo', Icon: '@/components/admin/Icon' },
    },
    // No "create first user" screen in production: the first admin is created by the seed script.
    autoLogin: false,
  },
  // Only the site itself may call the API with cookies.
  cors: [serverURL],
  csrf: [serverURL],
  // GraphQL is a second attack surface we do not need: disabled.
  graphQL: { disable: true },
  // Lock down the public REST API to what the front end needs (everything else returns 403 via access).
  routes: { admin: '/admin', api: '/api' },
  upload: {
    limits: { fileSize: 200 * 1024 * 1024 },
    abortOnLimit: true,
    safeFileNames: true,
    preserveExtension: 4,
  },
  collections: [Articles, Realisations, Media, Albums, Documents, Messages, Users],
  globals: [Site, Programme],
  editor: lexicalEditor(),
  db: dbUri.startsWith('postgres')
    ? postgresAdapter({
        // Hosted Postgres (Supabase pooler, Neon…) presents a chain Node does not trust by default; `sslmode=` in the
        // URI would force verify-full, so it is removed and SSL is configured explicitly. Local Postgres: no SSL.
        pool: {
          connectionString: dbUri.replace(/[?&]sslmode=[^&]*/, '').replace(/\?$/, ''),
          ssl: /localhost|127\.0\.0\.1/.test(dbUri) ? undefined : { rejectUnauthorized: false },
        },
      })
    : sqliteAdapter({ client: { url: dbUri } }),
  sharp,
  plugins: useS3
    ? [
        s3Storage({
          collections: { media: { prefix: 'media' }, documents: { prefix: 'documents' } },
          bucket: process.env.S3_BUCKET!,
          config: {
            region: process.env.S3_REGION,
            endpoint: process.env.S3_ENDPOINT || undefined,
            forcePathStyle: Boolean(process.env.S3_ENDPOINT),
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID!,
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
            },
          },
        }),
      ]
    : [],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  telemetry: false,
})
