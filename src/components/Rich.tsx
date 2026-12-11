import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

/** Renders Lexical JSON from the CMS. Output is React elements (escaped), never raw HTML injection. */
export default function Rich({ data, className = '' }: { data: unknown; className?: string }) {
  if (!data || typeof data !== 'object') return null
  return <div className={`prose-site ${className}`}><RichText data={data as SerializedEditorState} /></div>
}
