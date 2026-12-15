import Link from "next/link";
import { notFound } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import LineaBarberia from "@/components/LineaBarberia";
import Logo from "@/components/Logo";
import {
  obtenerNegocioConHorarios,
  obtenerServiciosActivos,
} from "@/lib/supabase/server";

function IconoFlechaIzquierda() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export default async function PaginaReserva({ slug }: { slug: string }) {
  const negocio = await obtenerNegocioConHorarios(slug);

  if (!negocio) notFound();

  const servicios = await obtenerServiciosActivos(negocio.id);
  const horarios = negocio.horarios ?? [];

  return (
    <div className="tema-claro min-h-dvh bg-canvas pb-24 text-carbon lg:pb-0">
      <header className="sticky top-0 z-40 border-b border-carbon/10 bg-canvas">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-6">
          <Link
            href={`/${slug}`}
            className="group flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            <Logo height={28} priority />
            <span className="truncate font-display text-base leading-tight text-carbon sm:text-lg">
              {negocio.nombre}
            </span>
          </Link>

          <Link
            href={`/${slug}`}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-carbon/60 transition-colors hover:text-carbon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            <IconoFlechaIzquierda />
            <span className="hidden sm:inline">Volver al inicio</span>
            <span className="sm:hidden">Inicio</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <div className="max-w-2xl motion-safe:animate-fade-up">
          <div className="flex items-center gap-3">
            <LineaBarberia variant="signal" className="w-10" />
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-carbon/60">
              Reserva en línea
            </p>
          </div>

          <h1 className="mt-5 text-balance font-display text-4xl leading-[0.95] tracking-[-0.02em] text-carbon sm:text-5xl lg:text-6xl">
            Reserva tu cita
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-carbon/60">
            Elige servicio, fecha y hora. Te esperamos en {negocio.nombre}.
          </p>
        </div>

        <div className="mt-8 sm:mt-10">
          <BookingForm
            negocio={negocio}
            servicios={servicios}
            horarios={horarios}
          />
        </div>

        <footer className="mt-12 border-t border-carbon/10 pt-6">
          <div className="flex flex-col gap-2 text-[13px] text-carbon/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              {negocio.nombre}
              {negocio.direccion ? ` · ${negocio.direccion}` : ""}
            </p>
            <Link
              href={`/${slug}`}
              className="font-medium text-carbon underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-carbon/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              Volver al inicio
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
