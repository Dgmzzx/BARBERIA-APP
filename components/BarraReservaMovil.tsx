"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useEstadoEnVivo } from "@/components/LiveStatusProvider";

export default function BarraReservaMovil({ slug }: { slug: string }) {
  const [visible, setVisible] = useState(false);
  const { montado, cargando, error, estado, proximoCupo } = useEstadoEnVivo();

  useEffect(() => {
    function alHacerScroll() {
      setVisible(window.scrollY > 360);
    }

    alHacerScroll();
    window.addEventListener("scroll", alHacerScroll, { passive: true });

    return () => window.removeEventListener("scroll", alHacerScroll);
  }, []);

  if (!visible) return null;

  const consultando = !montado || cargando;
  const detalle = consultando
    ? "Consultando disponibilidad"
    : error
      ? "Reserva en línea"
      : proximoCupo
        ? `${estado?.abierto ? "Abierto" : "Cerrado"} · ${proximoCupo.etiqueta}`
        : "Reserva para otra fecha";

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-carbon/10 bg-canvas/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_40px_-24px_rgba(17,17,17,0.35)] backdrop-blur-md motion-safe:animate-fade-up sm:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-carbon/60">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                consultando || error
                  ? "bg-carbon/25"
                  : estado?.abierto
                    ? "bg-signal"
                    : "bg-carbon/35"
              }`}
              aria-hidden="true"
            />
            {estado?.abierto && !consultando && !error
              ? "Abierto ahora"
              : "Reserva en línea"}
          </p>
          <p className="mt-0.5 truncate text-[13px] font-medium text-carbon">
            {detalle}
          </p>
        </div>

        <Link
          href={`/${slug}/reservar`}
          className="flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-signal px-4 text-sm font-semibold text-carbon transition-transform duration-150 ease-ui active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          Reservar
        </Link>
      </div>
    </div>
  );
}
