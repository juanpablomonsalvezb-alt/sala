"use client";

import { useEffect, useState } from "react";

// Franja utilitaria sobre el header — fecha + "edición" al estilo de un
// masthead de prensa financiera (WSJ/FT). Fecha en cliente para evitar que
// quede fija en el momento del último build/revalidate de la página.
export function MastheadStrip() {
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    setDateStr(
      new Date().toLocaleDateString("es-CL", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  return (
    <div className="bg-[#111] text-white h-7 flex items-center overflow-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 w-full flex items-center justify-between gap-4">
        <span className="text-[9px] uppercase tracking-[0.12em] text-white/40 capitalize truncate">
          {dateStr || "Edición de hoy"}
        </span>
        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#FF4F00] shrink-0">
          Edición LatAm
        </span>
      </div>
    </div>
  );
}
