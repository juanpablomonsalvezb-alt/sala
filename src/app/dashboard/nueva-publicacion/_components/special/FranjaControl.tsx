'use client'

import { useEffect, useRef, useState } from 'react'
import type { FranjaAdmin, FranjaInput, PortadaActiva } from '@/lib/franja'

type Action = 'guardar' | 'publicar'

/** Estado del interruptor "Mostrar en la franja de portada". */
export function useFranja(postId: string, initial: FranjaAdmin | null) {
  const pending = initial?.pendientes[postId]
  const [activo, setActivo] = useState(initial?.activo ?? null)
  const [autorizado, setAutorizado] = useState(pending?.reemplaza ?? null)
  const [requiere, setRequiere] = useState(!!pending?.requiereConfirmacion)
  const [on, setOn] = useState((!!postId && initial?.activo?.id === postId) || (!!pending && !pending.requiereConfirmacion))
  const [cambio, setCambio] = useState(false)
  const [asking, setAsking] = useState<{ action: Action; actual: PortadaActiva } | null>(null)
  const otro = activo && activo.id !== postId ? activo : null

  return {
    on, requiere, otro, asking,
    enPortada: !!postId && activo?.id === postId,
    toggle(next: boolean) { setOn(next); setCambio(true) },
    /** true = hay que confirmar antes: se abre el diálogo y no se guarda nada. */
    ask(action: Action, esperado?: string) {
      if (!on || !otro || esperado === otro.id || (!cambio && autorizado === otro.id)) return false
      setAsking({ action, actual: otro })
      return true
    },
    input: (esperado?: string): FranjaInput => ({ activar: on, cambio: cambio || !!esperado, esperado: esperado ?? null }),
    /** Otra persona cambió la portada mientras se editaba. */
    conflict(action: Action, actual: PortadaActiva) {
      setActivo(actual)
      setCambio(true)
      setAsking({ action, actual })
    },
    saved(titulo: string, isPublished: boolean) {
      if (cambio || asking) setRequiere(false)
      if (isPublished && on) setActivo({ id: postId, titulo })
      if (!on && activo?.id === postId) setActivo(null)
      if (!isPublished && on) setAutorizado(otro?.id ?? null)
      setCambio(false)
    },
    close: () => setAsking(null),
    cancel() { setAsking(null); setOn(false); setCambio(true) },
  }
}
export type Franja = ReturnType<typeof useFranja>

export function FranjaSwitch({ franja, isNew, isPublished, issues }: { franja: Franja; isNew: boolean; isPublished: boolean; issues: string[] }) {
  const { on, enPortada, requiere, otro } = franja
  const status = isNew
    ? 'Guarda primero el borrador para poder activarla.'
    : on && issues.length
      ? `Para activar la franja: ${issues.join(' ')}`
      : requiere && !on
        ? `Requiere confirmación: ${otro ? `ya aparece “${otro.titulo}” en portada. ` : ''}Activa la opción y guarda para mostrar este especial.`
        : on && !isPublished
          ? 'Pendiente de publicación'
          : on && enPortada
            ? 'En portada'
            : ''
  return (
    <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#EEE] pt-3" style={{ fontFamily: 'var(--font-sans, sans-serif)' }}>
      <button
        type="button" role="switch" id="franja-switch" aria-checked={on} aria-labelledby="franja-label" aria-describedby="franja-help franja-status"
        disabled={isNew} onClick={() => franja.toggle(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121212] disabled:opacity-40 ${on ? 'border-[#C8420F] bg-[#C8420F]' : 'border-[#767676] bg-[#767676]'}`}
      >
        <span className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white transition-[left] ${on ? 'left-[22px]' : 'left-[2px]'}`} />
      </button>
      <div className="min-w-0 flex-1 basis-[240px]">
        <label id="franja-label" htmlFor="franja-switch" className="cursor-pointer text-[13px] font-semibold text-[#121212]">Mostrar en la franja de portada</label>
        <p id="franja-help" className="text-[12px] text-[#666]">Aparecerá debajo de la cabecera de Nebbuler mientras esté publicado y esta opción siga activa.</p>
      </div>
      <p id="franja-status" role="status" className="text-[12px] font-semibold text-[#932E08]">{status}</p>
    </div>
  )
}

export function FranjaDialog({ franja, onReplace }: { franja: Franja; onReplace: (action: Action, id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { asking } = franja
  useEffect(() => { if (asking) ref.current?.showModal() }, [asking])
  if (!asking) return null
  return (
    <dialog
      ref={ref} aria-labelledby="franja-dialog" onCancel={(e) => { e.preventDefault(); franja.cancel() }}
      className="m-auto w-[min(460px,92vw)] border border-[#DEDEDE] p-6 backdrop:bg-black/40" style={{ fontFamily: 'var(--font-sans, sans-serif)' }}
    >
      <p id="franja-dialog" className="text-[15px] leading-relaxed text-[#121212]">
        Ya aparece “{asking.actual.titulo}” en portada. ¿Quieres reemplazarlo por este especial? El anterior seguirá publicado.
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" autoFocus className="border border-[#121212] px-4 py-2 text-[13px] font-medium" onClick={franja.cancel}>Cancelar</button>
        <button type="button" className="border border-[#121212] bg-[#121212] px-4 py-2 text-[13px] font-medium text-white" onClick={() => { franja.close(); onReplace(asking.action, asking.actual.id) }}>Reemplazar</button>
      </div>
    </dialog>
  )
}
