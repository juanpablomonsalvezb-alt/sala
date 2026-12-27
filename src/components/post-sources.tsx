import { createClient } from '@/lib/supabase/server'

type Row = {
  id: string
  title: string
  publisher: string | null
  url: string
  source_date: string | null
  kind: 'primaria' | 'prensa' | 'dato' | 'declarado'
}

function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })
}

// "Fuentes" al final del texto: numeradas, título enlazado, medio y fecha.
export default async function PostSources({ postId }: { postId: string }) {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query = () => (supabase as any)
    .from('sala_post_sources')
    .select('id, title, publisher, url, source_date, kind')
    .eq('post_id', postId)
    .order('position', { ascending: true })
  // Las privadas no se muestran ni al autor con sesión. Sin la migración no existe la columna.
  let { data, error } = await query().eq('is_public', true)
  if (error) ({ data } = await query())
  const rows = (data ?? []) as Row[]
  if (rows.length === 0) return null

  return (
    <section className="max-w-[680px] mt-10" aria-labelledby="fuentes-heading">
      <hr className="nyt-rule mb-6" />
      <h2 id="fuentes-heading" className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-[#666666] mb-4">
        Fuentes
      </h2>
      <ol className="list-decimal pl-5 space-y-2 font-sans text-[14px] text-[#121212]">
        {rows.map((r) => (
          <li key={r.id} className="pl-1">
            {r.url ? (
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-80">
                {r.title}
              </a>
            ) : (
              r.title
            )}
            <span className="text-[#767676] [font-variant-numeric:tabular-nums]">
              {[r.publisher, r.source_date ? formatDate(r.source_date) : null].filter(Boolean).map((t) => ` · ${t}`).join('')}
            </span>
            {r.kind === 'declarado' && (
              <span className="ml-2 border border-[#DEDEDE] rounded-full px-2 py-0.5 text-[11px] text-[#666666]">
                Declarado por la empresa
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
