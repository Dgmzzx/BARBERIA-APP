import Link from "next/link";
import { notFound } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import LineaBarberia from "@/components/LineaBarberia";
import {
  obtenerNegocioConHorarios,
  obtenerServiciosActivos,
} from "@/lib/supabase/server";

export default async function PaginaReserva({ slug }: { slug: string }) {
  const negocio = await obtenerNegocioConHorarios(slug);

  if (!negocio) notFound();

  const servicios = await obtenerServiciosActivos(negocio.id);
  const horarios = negocio.horarios ?? [];
  const inicial = negocio.nombre.trim().charAt(0).toUpperCase() || "B";

  return (
    <main className="relative mx-auto min-h-dvh w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div
        aria-hidden="true"
        className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-[420px]"
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={`/${slug}`}
            className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-[13px] font-medium text-cream/60 transition-colors hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/40"
          >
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
            Volver al inicio
          </Link>

          <Link
            href={`/${slug}`}
            className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/40"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brass/25 bg-brass/10 font-display text-base text-brass"
            >
              {inicial}
            </span>
            <span className="truncate font-display text-base leading-tight text-cream">
              {negocio.nombre}
            </span>
          </Link>
        </div>

        <header className="mt-10 text-center sm:mt-12">
          <LineaBarberia className="mx-auto w-16" />

          <h1 className="mt-4 text-balance font-display text-3xl leading-tight text-cream sm:text-4xl">
            Reserva tu cita
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-cream/55">
            Elige servicio, fecha y hora. Te esperamos en {negocio.nombre}.
          </p>
        </header>

        <div className="mt-8 sm:mt-10">
          <BookingForm
            negocio={negocio}
            servicios={servicios}
            horarios={horarios}
          />
        </div>

        <footer className="mt-12 text-center">
          <Link
            href={`/${slug}`}
            className="inline-flex min-h-10 items-center text-xs text-cream/55 underline-offset-4 transition-colors hover:text-brass hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/40"
          >
            Volver al inicio
          </Link>
          <p className="mt-2 text-xs text-cream/40">{negocio.nombre}</p>
        </footer>
      </div>
    </main>
  );
}
