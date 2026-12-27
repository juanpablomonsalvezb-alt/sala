// La misma respuesta para enlaces inválidos, vencidos o revocados.
export default function Unavailable() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="font-serif text-[30px] font-bold text-[#121212]">Nebbuler<span className="text-[#E8521A]">.</span></p>
      <h1 className="mt-6 text-[18px] font-bold text-[#121212]">Esta vista previa ya no está disponible.</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-[#555]">
        El enlace puede haber expirado o haber sido desactivado por el equipo editorial.
      </p>
      {/* Carga completa a propósito: sale del modo privado. */}
      <a href="/" className="mt-6 bg-[#121212] px-5 py-3 text-[13px] font-semibold text-white">Ir a Nebbuler</a>
    </main>
  )
}
