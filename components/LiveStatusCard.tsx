"use client";

import Link from "next/link";
import { useEstadoEnVivo } from "@/components/LiveStatusProvider";

function IconoFlecha() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export default function LiveStatusCard({ slug }: { slug: string }) {
  const { montado, cargando, error, estado, proximoCupo } = useEstadoEnVivo();
  const consultando = !montado || cargando;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-carbon bg-canvas shadow-[0_24px_60px_-32px_rgba(17,17,17,0.35)]">
      <div className="h-1 w-full bg-signal" aria-hidden="true" />

      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-carbon/60">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              {!consultando && !error && estado?.abierto && (
                <span className="absolute inline-flex h-full w-full rounded-full bg-signal opacity-70 motion-safe:animate-ping" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  consultando || error
                    ? "bg-carbon/25"
                    : estado?.abierto
                      ? "bg-signal"
                      : "bg-carbon/35"
                }`}
              />
            </span>
            {error ? "Agenda" : "En vivo"}
          </span>

          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-carbon/60">
            Reserva en línea
          </span>
        </div>

        <div className="mt-4 min-h-[4.5rem]" aria-live="polite">
          {consultando ? (
            <>
              <p className="font-display text-2xl leading-tight text-carbon">
                Consultando disponibilidad
              </p>
              <p className="mt-1 text-sm leading-relaxed text-carbon/60">
                Revisando la agenda de la barbería…
              </p>
            </>
          ) : error ? (
            <>
              <p className="font-display text-2xl leading-tight text-carbon">
                Disponibilidad en línea no disponible
              </p>
              <p className="mt-1 text-sm leading-relaxed text-carbon/60">
                Reserva tu cita y elige el horario que prefieras.
              </p>
            </>
          ) : (
            <>
              <p className="font-display text-2xl leading-tight text-carbon">
                {estado?.etiqueta ?? "Cerrado"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-carbon/60">
                {estado?.detalle ?? "Consulta el horario del negocio."}
              </p>
            </>
          )}
        </div>

        <div className="mt-5 border-t border-dashed border-carbon/20 pt-4">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-carbon/60">
            Próximo cupo
          </p>

          {consultando ? (
            <p className="mt-1.5 font-mono text-xl tabular-nums text-carbon/35">
              <span aria-hidden="true">—:—</span>
            </p>
          ) : error ? (
            <p className="mt-1.5 text-sm leading-relaxed text-carbon/60">
              La disponibilidad se confirma al elegir la hora.
            </p>
          ) : proximoCupo ? (
            <p className="mt-1.5 flex items-center gap-2 font-mono text-xl font-medium tabular-nums text-carbon sm:text-2xl">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                {proximoCupo.etiqueta}
              </span>
            </p>
          ) : (
            <p className="mt-1.5 text-sm leading-relaxed text-carbon/60">
              Sin cupos en los próximos días. Reserva para otra fecha.
            </p>
          )}
        </div>

        <Link
          href={`/${slug}/reservar`}
          className="mt-5 flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-signal px-4 text-sm font-semibold text-carbon transition-[transform,box-shadow] duration-150 ease-ui hover:shadow-[0_10px_24px_-12px_rgba(21,145,234,0.8)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          Reservar cita
          <IconoFlecha />
        </Link>
      </div>
    </div>
  );
}
