'use client'

import { useActionState, useRef, useEffect } from 'react'
import { addComment } from '@/app/[creator]/[post]/_comment-actions'

export default function CommentForm({ postId, path }: { postId: string; path: string }) {
  const [state, action, pending] = useActionState(addComment.bind(null, postId, path), {})
  const ref = useRef<HTMLFormElement>(null)
  useEffect(() => { if (state.ok) ref.current?.reset() }, [state])

  return (
    <form ref={ref} action={action} className="mb-8">
      <textarea
        name="body"
        required
        minLength={2}
        maxLength={1500}
        rows={3}
        placeholder="Suma tu mirada a la conversación…"
        className="w-full border border-[#DEDEDE] bg-white p-3 font-sans text-[14px] text-[#121212] placeholder:text-[#AAAAAA] focus:outline-none focus:border-[#121212]"
      />
      {state.error && <p className="mt-1 font-sans text-[12px] text-[#FF4F00]">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 bg-[#121212] text-white font-sans text-[12px] font-medium px-5 py-2.5 hover:bg-[#333] transition-colors disabled:opacity-50"
      >
        {pending ? 'Publicando…' : 'Comentar'}
      </button>
    </form>
  )
}
