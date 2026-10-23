import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import CommentForm from './comment-form'
import { deleteComment, reportComment, hideComment } from '@/app/[creator]/[post]/_comment-actions'

type CommentRow = { id: string; user_id: string; author_name: string; body: string; created_at: string }

// Comentarios al fondo de la columna. Leer es público; comentar exige cuenta de lector.
export default async function PostComments({ postId, path }: { postId: string; path: string }) {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const [{ data: { user } }, { data }] = await Promise.all([
    supabase.auth.getUser(),
    db.from('sala_comments')
      .select('id, user_id, author_name, body, created_at')
      .eq('post_id', postId)
      .eq('is_hidden', false)
      .order('created_at', { ascending: true })
      .limit(200),
  ])
  const comments = (data ?? []) as CommentRow[]

  let isOfficial = false
  if (user) {
    const { data: c } = await db.from('sala_creators').select('is_official').eq('user_id', user.id).maybeSingle()
    isOfficial = Boolean(c?.is_official)
  }

  return (
    <section id="comentarios" className="max-w-[680px] mt-10 scroll-mt-20">
      <hr className="nyt-rule mb-6" />
      <h2 className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-[#666666] mb-5">
        Comentarios{comments.length > 0 ? ` (${comments.length})` : ''}
      </h2>

      {user ? (
        <CommentForm postId={postId} path={path} />
      ) : (
        <div className="mb-8 border border-[#DEDEDE] bg-white p-4">
          <p className="font-sans text-[14px] text-[#444] mb-3">Únete a Nebbuler con tu nombre y correo para comentar.</p>
          <Link
            href={`/registro?next=${encodeURIComponent(`${path}#comentarios`)}`}
            className="inline-block bg-[#FF4F00] text-white font-sans text-[12px] font-bold uppercase tracking-[0.04em] px-5 py-2.5 hover:bg-[#D43D00] transition-colors"
          >
            Unirme para comentar →
          </Link>
        </div>
      )}

      {comments.length === 0 ? (
        <p className="font-sans text-[13px] text-[#767676]">Aún no hay comentarios. Sé el primero.</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {comments.map((c) => (
            <li key={c.id} className="border-b border-[#EEE] pb-5">
              <p className="font-sans text-[13px] font-semibold text-[#121212]">
                {c.author_name}
                <span className="ml-2 font-normal text-[#767676]">
                  {new Date(c.created_at).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </p>
              <p className="mt-1.5 font-sans text-[14px] text-[#222] leading-relaxed whitespace-pre-wrap break-words">{c.body}</p>
              {user && (
                <div className="mt-2 flex gap-4 font-sans text-[11px] text-[#767676]">
                  {c.user_id === user.id ? (
                    <form action={deleteComment}>
                      <input type="hidden" name="id" value={c.id} /><input type="hidden" name="path" value={path} />
                      <button className="hover:text-[#121212] underline-offset-2 hover:underline">Borrar</button>
                    </form>
                  ) : (
                    <form action={reportComment}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="hover:text-[#121212] underline-offset-2 hover:underline">Reportar</button>
                    </form>
                  )}
                  {isOfficial && (
                    <form action={hideComment}>
                      <input type="hidden" name="id" value={c.id} /><input type="hidden" name="path" value={path} />
                      <button className="hover:text-[#FF4F00] underline-offset-2 hover:underline">Ocultar</button>
                    </form>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
