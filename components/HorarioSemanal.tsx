"use client";

import { useEffect, useState } from "react";
import { diaLocal } from "@/lib/disponibilidad";
import type { DiaHorario, RangoHorario } from "@/lib/disponibilidad";
import { formatearHora12h } from "@/lib/helpers";

function formatearRango({ apertura, cierre }: RangoHorario): string {
  return `${formatearHora12h(apertura.slice(0, 5))} – ${formatearHora12h(
    cierre.slice(0, 5),
  )}`;
}

export default function HorarioSemanal({ dias }: { dias: DiaHorario[] }) {
  const [hoy, setHoy] = useState<number | null>(null);

  useEffect(() => {
    setHoy(diaLocal(new Date()));
  }, []);

  return (
    <dl className="mt-8">
      {dias.map((fila) => {
        const esHoy = hoy === fila.dia;

        return (
          <div
            key={fila.dia}
            className={`grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-4 border-b border-canvas/10 py-3 last:border-0 ${
              esHoy ? "text-canvas" : "text-canvas/60"
            }`}
          >
            <dt className="flex items-center gap-2 text-sm">
              {esHoy && (
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                  aria-hidden="true"
                />
              )}
              <span className={esHoy ? "font-medium text-canvas" : ""}>
                {fila.label}
              </span>
              {esHoy && <span className="sr-only">(hoy)</span>}
            </dt>
            <dd className="flex flex-wrap items-baseline justify-end gap-x-1.5 gap-y-1 font-mono text-[13px] leading-relaxed tabular-nums">
              {fila.rangos.length > 0 ? (
                fila.rangos.map((rango, indice) => (
                  <span
                    key={`${rango.apertura}-${rango.cierre}`}
                    className="whitespace-nowrap"
                  >
                    {indice > 0 && (
                      <span className="pr-1.5 text-canvas/40" aria-hidden="true">
                        ·
                      </span>
                    )}
                    {formatearRango(rango)}
                  </span>
                ))
              ) : (
                <span>Cerrado</span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
