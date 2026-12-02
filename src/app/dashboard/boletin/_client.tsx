'use client'

import { useEffect, useState, useTransition } from 'react'
import { sendRealDigest, sendTestDigest } from './_actions'

type LastSent = {
  sent_at: string
  recipients_count: number
  posts_included: number
  deals_included: number
} | null

const NOTE_KEY = 'nebbuler:boletin:carta'

export default function BoletinClient({
  activeCount,
  unsubscribedCount,
  lastSent,
}: {
  activeCount: number
  unsubscribedCount: number
  lastSent: LastSent
}) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [note, setNote] = useState('')

  // Borrador local de la carta: sobrevive a recargar la página, no a cambiar de equipo.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(NOTE_KEY)
      if (saved) setNote(saved)
    } catch {}
  }, [])

  function updateNote(v: string) {
    setNote(v)
    try {
      localStorage.setItem(NOTE_KEY, v)
    } catch {}
  }

  function runTest() {
    setMessage(null)
    startTransition(async () => {
      const result = await sendTestDigest(note)
      setMessage(
        result.error
          ? { text: result.error, ok: false }
          : { text: 'Prueba enviada a tu correo. Revisa la bandeja de entrada (y spam).', ok: true }
      )
    })
  }

  function runReal() {
    setMessage(null)
    setConfirming(false)
    startTransition(async () => {
      const result = await sendRealDigest(note)
      setMessage(
        result.error
          ? { text: result.error, ok: false }
          : { text: `Enviado a ${result.recipients} suscriptores.`, ok: true }
      )
      if (!result.error) {
        setNote('')
        try {
          localStorage.removeItem(NOTE_KEY)
        } catch {}
      }
    })
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-14">
      <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">
        Nebbuler Oficial
      </p>
      <h1 className="font-serif font-bold text-[32px] text-[#121212] mb-2">Boletín</h1>
      <p className="text-[14px] text-[#767676] mb-10 max-w-xl leading-relaxed">
        Últimas columnas + últimas rondas del Radar, a quien se suscribió desde /registro,
        /equipo o el widget de suscripción. Corre automático los jueves (sin carta) — acá puedes ver el
        estado y mandarlo a mano con tu carta del editor.
      </p>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <Stat label="Suscriptores activos" value={activeCount} />
        <Stat label="Dados de baja" value={unsubscribedCount} />
        <Stat
          label="Último envío"
          value={lastSent ? `${lastSent.recipients_count}` : '—'}
          sub={lastSent ? new Date(lastSent.sent_at).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }) : 'Todavía no se envió ninguno'}
        />
      </div>

      <div className="mb-8">
        <label htmlFor="editor-note" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#767676] mb-2">
          Carta del editor (opcional)
        </label>
        <textarea
          id="editor-note"
          value={note}
          onChange={(e) => updateNote(e.target.value)}
          maxLength={3000}
          rows={7}
          placeholder={'Hola,\n\nEsta semana me llamó la atención…'}
          className="w-full border border-[#DEDEDE] bg-white px-4 py-3 font-serif text-[15px] leading-relaxed text-[#121212] focus:outline-none focus:border-[#121212]"
        />
        <p className="text-[11px] text-[#999999] mt-1.5">
          Va arriba del boletín, firmada con tu nombre. Separa párrafos con una línea en blanco. Si la dejas vacía, sale sin carta.
        </p>
      </div>

      {message && (
        <div
          className={`mb-6 border px-4 py-3 text-[13px] ${
            message.ok ? 'border-[#DEDEDE] bg-[#FAFAFA] text-[#121212]' : 'border-[#FF4F00] bg-[#FFF0E8] text-[#B00020]'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={runTest}
          disabled={isPending}
          className="border border-[#121212] bg-white text-[#121212] text-[12px] font-bold uppercase tracking-[0.06em] px-5 py-3 hover:bg-[#121212] hover:text-white transition-colors disabled:opacity-50"
        >
          {isPending ? 'Enviando…' : 'Mandarme una prueba'}
        </button>

        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={isPending || activeCount === 0}
            className="bg-[#FF4F00] text-white text-[12px] font-bold uppercase tracking-[0.06em] px-5 py-3 hover:bg-[#D43D00] transition-colors disabled:opacity-50"
          >
            Enviar a los {activeCount} suscriptores
          </button>
        ) : (
          <div className="flex items-center gap-2 border border-[#FF4F00] px-4 py-2">
            <span className="text-[12px] text-[#121212]">¿Seguro? Les llega a los {activeCount} ahora mismo.</span>
            <button
              type="button"
              onClick={runReal}
              disabled={isPending}
              className="bg-[#FF4F00] text-white text-[11px] font-bold uppercase px-3 py-1.5"
            >
              Sí, enviar
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="text-[11px] text-[#767676] uppercase font-bold px-2"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="border border-[#DEDEDE] bg-white p-5">
      <p className="font-serif text-[28px] font-bold text-[#121212] leading-none mb-2">{value}</p>
      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#767676]">{label}</p>
      {sub && <p className="text-[11px] text-[#999999] mt-1">{sub}</p>}
    </div>
  )
}
