import Link from "next/link";
import { notFound } from "next/navigation";
import LineaBarberia from "@/components/LineaBarberia";
import {
  formatearHora12h,
  telefonoInternacional,
  urlWhatsApp,
} from "@/lib/helpers";
import {
  obtenerNegocioConHorarios,
  obtenerServiciosActivos,
} from "@/lib/supabase/server";
import type { Horario, NegocioConHorarios } from "@/lib/types";

const DIAS = [
  { n: 1, label: "Lunes" },
  { n: 2, label: "Martes" },
  { n: 3, label: "Miércoles" },
  { n: 4, label: "Jueves" },
  { n: 5, label: "Viernes" },
  { n: 6, label: "Sábado" },
  { n: 7, label: "Domingo" },
];

type Rango = {
  apertura: string;
  cierre: string;
};

function formatearRango({ apertura, cierre }: Rango): string {
  return `${formatearHora12h(apertura.slice(0, 5))} – ${formatearHora12h(cierre.slice(0, 5))}`;
}

function construirHorario(
  negocio: NegocioConHorarios,
  horarios: Horario[],
): { dia: number; label: string; rangos: Rango[] }[] {
  if (horarios.length > 0) {
    return DIAS.map(({ n, label }) => ({
      dia: n,
      label,
      rangos: horarios
        .filter((horario) => horario.dia_semana === n)
        .sort((a, b) => a.orden - b.orden)
        .map((horario) => ({
          apertura: horario.apertura,
          cierre: horario.cierre,
        })),
    })).filter((fila) => fila.rangos.length > 0);
  }

  const dias = new Set(negocio.dias_laborales ?? []);
  const rangos: Rango[] = [];

  if (negocio.hora_apertura && negocio.hora_cierre) {
    rangos.push({
      apertura: negocio.hora_apertura,
      cierre: negocio.hora_cierre,
    });
  }

  if (negocio.hora_apertura_2 && negocio.hora_cierre_2) {
    rangos.push({
      apertura: negocio.hora_apertura_2,
      cierre: negocio.hora_cierre_2,
    });
  }

  return DIAS.filter(({ n }) => dias.has(n)).map(({ n, label }) => ({
    dia: n,
    label,
    rangos,
  }));
}

export default async function PaginaInicio({ slug }: { slug: string }) {
  const negocio = await obtenerNegocioConHorarios(slug);

  if (!negocio) notFound();

  const servicios = await obtenerServiciosActivos(negocio.id);
  const horarios = negocio.horarios ?? [];
  const filasHorario = construirHorario(negocio, horarios);
  const descripcion = negocio.descripcion?.trim();
  const direccion = negocio.direccion?.trim();
  const telefono = negocio.telefono?.trim();
  const telefonoEnlace = telefono
    ? `tel:+${telefonoInternacional(telefono)}`
    : null;
  const whatsappEnlace =
    telefono && telefonoInternacional(telefono).length >= 10
      ? urlWhatsApp(
          telefono,
          "Hola, quiero información sobre sus servicios.",
        )
      : null;
  const inicial = negocio.nombre.trim().charAt(0).toUpperCase() || "B";
  const hayHorario = filasHorario.length > 0;
  const hayContacto = Boolean(direccion || telefono);

  return (
    <main className="relative mx-auto min-h-dvh w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:py-16">
      <div
        aria-hidden="true"
        className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-[440px]"
      />

      <div className="relative">
        <header className="flex items-center justify-between gap-4">
          <Link
            href={`/${slug}`}
            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/40"
          >
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brass/25 bg-brass/10 font-display text-lg text-brass"
            >
              {inicial}
            </span>
            <span className="truncate font-display text-lg leading-tight text-cream">
              {negocio.nombre}
            </span>
          </Link>

          <Link
            href={`/${slug}/reservar`}
            className="hidden min-h-11 shrink-0 items-center justify-center rounded-xl bg-brass px-5 text-sm font-semibold text-ink transition-[filter,transform] duration-150 ease-ui hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60 sm:inline-flex"
          >
            Reservar cita
          </Link>
        </header>

        <section className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start lg:gap-14">
          <div>
            <LineaBarberia className="w-16" />

            <h1 className="mt-5 break-words text-balance font-display text-4xl leading-[1.05] tracking-[-0.01em] text-cream sm:text-5xl lg:text-6xl">
              {negocio.nombre}
            </h1>

            {descripcion && (
              <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/70 sm:text-lg">
                {descripcion}
              </p>
            )}

            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-cream/55">
              Reserva tu cita en línea, sin llamadas ni esperas. Elige servicio,
              fecha y hora en segundos.
            </p>

            <div className="mt-8">
              <Link
                href={`/${slug}/reservar`}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brass px-6 text-[15px] font-semibold text-ink transition-[filter,transform] duration-150 ease-ui hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60 sm:w-auto"
              >
                Reservar cita
              </Link>
            </div>
          </div>

          {(hayHorario || hayContacto) && (
            <aside
              aria-label="Información del negocio"
              className="rounded-3xl border border-line bg-surface/50 p-5 sm:p-6"
            >
              {hayHorario && (
                <section aria-labelledby="horario-titulo">
                  <h2
                    id="horario-titulo"
                    className="font-display text-xl text-cream"
                  >
                    Horario
                  </h2>
                  <dl className="mt-4 space-y-2.5">
                    {filasHorario.map((fila) => (
                      <div
                        key={fila.dia}
                        className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-baseline gap-3 border-b border-line/60 pb-2.5 last:border-0 last:pb-0"
                      >
                        <dt className="text-[13px] text-cream/55">
                          {fila.label}
                        </dt>
                        <dd className="text-right font-mono text-[12px] leading-relaxed tabular-nums text-cream/85">
                          {fila.rangos.map(formatearRango).join(" · ")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {hayContacto && (
                <section
                  aria-labelledby="contacto-titulo"
                  className={
                    hayHorario ? "mt-6 border-t border-line/60 pt-5" : ""
                  }
                >
                  <h2
                    id="contacto-titulo"
                    className="font-display text-xl text-cream"
                  >
                    Contacto
                  </h2>

                  {direccion && (
                    <p className="mt-3 break-words text-sm leading-relaxed text-cream/65">
                      {direccion}
                    </p>
                  )}

                  {telefonoEnlace && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <a
                        href={telefonoEnlace}
                        className="inline-flex min-h-10 items-center font-mono text-[13px] tabular-nums text-brass underline-offset-4 transition-colors hover:text-cream hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/40"
                      >
                        {telefono}
                      </a>

                      {whatsappEnlace && (
                        <a
                          href={whatsappEnlace}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center rounded-lg border border-line px-3 text-[13px] text-cream/75 transition-colors hover:border-brass/40 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/40"
                        >
                          WhatsApp
                        </a>
                      )}
                    </div>
                  )}
                </section>
              )}
            </aside>
          )}
        </section>

        <section aria-labelledby="servicios-titulo" className="mt-16 sm:mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <LineaBarberia className="w-12" />
              <h2
                id="servicios-titulo"
                className="mt-4 font-display text-3xl text-cream sm:text-4xl"
              >
                Servicios
              </h2>
            </div>
            <p className="text-[13px] text-cream/50">
              Precios y duración aproximada
            </p>
          </div>

          {servicios.length > 0 ? (
            <ul className="mt-6 divide-y divide-line/60 border-y border-line/60">
              {servicios.map((servicio) => {
                const descripcionServicio = servicio.descripcion?.trim();

                return (
                  <li
                    key={servicio.id}
                    className="flex items-start justify-between gap-4 py-5"
                  >
                    <div className="min-w-0">
                      <h3 className="break-words text-base font-medium text-cream">
                        {servicio.nombre}
                      </h3>

                      {descripcionServicio && (
                        <p className="mt-1 break-words text-sm leading-relaxed text-cream/55">
                          {descripcionServicio}
                        </p>
                      )}

                      <p className="mt-1.5 text-xs text-cream/45">
                        ≈ {servicio.duracion_minutos} min
                      </p>
                    </div>

                    <span className="shrink-0 font-mono text-[15px] tabular-nums text-brass">
                      ${servicio.precio}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-line px-5 py-8 text-sm text-cream/55">
              Los servicios se están actualizando.{" "}
              {telefono
                ? "Llámanos para más información."
                : "Vuelve pronto para reservar."}
            </p>
          )}

          <div className="mt-8">
            <Link
              href={`/${slug}/reservar`}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brass px-6 text-[15px] font-semibold text-ink transition-[filter,transform] duration-150 ease-ui hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60 sm:w-auto"
            >
              Reservar cita
            </Link>
          </div>
        </section>

        <footer className="mt-16 border-t border-line/60 pt-6 sm:mt-20">
          <div className="flex flex-col gap-3 text-sm text-cream/55 sm:flex-row sm:items-center sm:justify-between">
            <p>{negocio.nombre}</p>
            <Link
              href={`/${slug}/reservar`}
              className="inline-flex min-h-10 items-center text-cream/70 underline-offset-4 transition-colors hover:text-brass hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/40"
            >
              Reservar cita
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
