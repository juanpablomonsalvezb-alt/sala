'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { createPreview, getPreview, revokePreview, type PreviewState } from '../../_preview-actions'

const button = 'border border-[#121212] px-3 py-2 text-[13px] font-medium disabled:opacity-40'
const STATUS = { 'sin-enlace': 'Sin enlace', activo: 'Activo', vencido: 'Vencido', revocado: 'Revocado' } as const

export default function SharePreview({ postId, title, format, dirty, onClose }: {
  postId: string; title: string; format: string; dirty: boolean; onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<PreviewState | null>(null)
  const [copied, setCopied] = useState(false)
  const [busy, start] = useTransition()

  useEffect(() => {
    ref.current?.showModal()
    void getPreview(postId).then(setState)
  }, [postId])

  const run = (action: (id: string) => Promise<PreviewState>, confirm?: string) => {
    if (confirm && !window.confirm(confirm)) return
    setCopied(false)
    start(async () => setState(await action(postId)))
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-label="Compartir vista previa" className="m-auto w-[min(520px,92vw)] border border-[#DEDEDE] p-6" style={{ fontFamily: 'var(--font-sans, sans-serif)' }}>
      <h2 className="text-[18px] font-bold text-[#121212]">Compartir vista previa</h2>
      <p className="mt-1 text-[13px] text-[#666]">Comparte una versión privada de este borrador para revisar su contenido antes de publicarlo.</p>
      <dl className="mt-4 grid grid-cols-[130px_1fr] gap-y-1 text-[13px]">
        <dt className="text-[#666]">Artículo</dt><dd>{title}</dd>
        <dt className="text-[#666]">Formato</dt><dd>{format}</dd>
        <dt className="text-[#666]">Borrador</dt><dd>{dirty ? 'Tiene cambios sin guardar' : 'Guardado'}</dd>
        <dt className="text-[#666]">Enlace</dt><dd data-testid="link-status">{state ? STATUS[state.status] : 'Consultando…'}</dd>
        {state?.expiresAt && state.status !== 'revocado' && (
          <><dt className="text-[#666]">{state.status === 'vencido' ? 'Venció' : 'Expira'}</dt><dd>{new Date(state.expiresAt).toLocaleString('es-CL', { dateStyle: 'long', timeStyle: 'short' })}</dd></>
        )}
      </dl>
      {state?.url && <input readOnly aria-label="Enlace privado" value={state.url} onFocus={(e) => e.target.select()} className="mt-3 w-full border border-[#DEDEDE] bg-[#FAFAFA] px-3 py-2 text-[12px]" />}
      {state?.error && <p role="alert" className="mt-2 text-[13px] text-[#B00020]">{state.error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {state?.status === 'activo' ? (
          <>
            {state.url && (
              <>
                <button type="button" className={button} onClick={() => navigator.clipboard.writeText(state.url!).then(() => setCopied(true)).catch(() => {})}>{copied ? 'Copiado ✓' : 'Copiar enlace'}</button>
                <a className={button} href={state.url} target="_blank" rel="noreferrer">Abrir vista previa</a>
              </>
            )}
            <button type="button" className={button} disabled={busy} onClick={() => run(createPreview, 'El enlace actual dejará de funcionar. ¿Generar uno nuevo?')}>Regenerar enlace</button>
            <button type="button" className={`${button} border-[#B00020] text-[#B00020]`} disabled={busy} onClick={() => run(revokePreview, '¿Revocar el acceso? Quien tenga el enlace ya no podrá verlo.')}>Revocar acceso</button>
          </>
        ) : (
          <button type="button" className={`${button} bg-[#121212] text-white`} disabled={busy || !state} onClick={() => run(createPreview)}>Generar enlace privado</button>
        )}
      </div>
      <p className="mt-4 text-[12px] leading-relaxed text-[#666]">
        Cualquier persona que reciba este enlace podrá consultar la última versión guardada del borrador durante siete días o hasta que se revoque el acceso.
      </p>
      <button type="button" className="mt-3 text-[13px] underline" onClick={() => ref.current?.close()}>Cerrar</button>
    </dialog>
  )
}
