import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BarraReservaMovil from "@/components/BarraReservaMovil";
import HorarioSemanal from "@/components/HorarioSemanal";
import LineaBarberia from "@/components/LineaBarberia";
import Logo from "@/components/Logo";
import LiveStatusCard from "@/components/LiveStatusCard";
import LiveStatusProvider from "@/components/LiveStatusProvider";
import NavSecciones from "@/components/NavSecciones";
import { construirDias } from "@/lib/disponibilidad";
import { telefonoInternacional, urlWhatsApp } from "@/lib/helpers";
import {
  obtenerNegocioConHorarios,
  obtenerServiciosActivos,
} from "@/lib/supabase/server";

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

export default async function PaginaInicio({ slug }: { slug: string }) {
  const negocio = await obtenerNegocioConHorarios(slug);

  if (!negocio) notFound();

  const servicios = await obtenerServiciosActivos(negocio.id);
  const dias = construirDias(negocio, negocio.horarios ?? []);
  const descripcion = negocio.descripcion?.trim();
  const direccion = negocio.direccion?.trim();
  const telefono = negocio.telefono?.trim();
  const telefonoEnlace = telefono
    ? `tel:+${telefonoInternacional(telefono)}`
    : null;
  const whatsappEnlace =
    telefono && telefonoInternacional(telefono).length >= 10
      ? urlWhatsApp(telefono, "Hola, quiero información sobre sus servicios.")
      : null;
  const mapaEnlace = direccion
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`
    : null;
  const hayHorario = dias.length > 0;
  const hayContacto = Boolean(direccion || telefonoEnlace || whatsappEnlace);
  const precios = servicios
    .map((servicio) => Number(servicio.precio))
    .filter((precio) => Number.isFinite(precio));
  const precioMin = precios.length > 0 ? Math.min(...precios) : null;
  const enlacesNav = [
    { href: "#servicios", label: "Servicios" },
    { href: "#como-funciona", label: "Cómo funciona" },
    { href: "#horario", label: "Horario" },
    ...(hayContacto ? [{ href: "#contacto", label: "Contacto" }] : []),
  ];
  const pasosReserva = [
    {
      titulo: "Elige tu servicio",
      detalle: "Consulta precios y duración, y selecciona el que necesitas.",
    },
    {
      titulo: "Escoge día y hora",
      detalle: "Mira qué horarios están libres en la agenda y elige el tuyo.",
    },
    {
      titulo: "Llega a la silla",
      detalle: "Guarda tu comprobante y preséntate a tu cita.",
    },
  ];

  return (
    <LiveStatusProvider negocioId={negocio.id} dias={dias}>
      <div className="tema-claro min-h-dvh bg-canvas pb-20 text-carbon sm:pb-0">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-carbon focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-canvas"
        >
          Saltar al contenido
        </a>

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

            <NavSecciones enlaces={enlacesNav} />

            <Link
              href={`/${slug}/reservar`}
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-signal px-3.5 text-[13px] font-semibold text-carbon transition-[transform,box-shadow] duration-150 ease-ui hover:shadow-[0_10px_24px_-12px_rgba(21,145,234,0.8)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:px-5 sm:text-sm"
            >
              <span className="sm:hidden">Reservar</span>
              <span className="hidden sm:inline">Reservar cita</span>
            </Link>
          </div>
        </header>

        <main id="contenido">
          <section className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:pb-24 lg:pt-20">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
              <div className="motion-safe:animate-fade-up">
                <div className="flex items-center gap-3">
                  <LineaBarberia variant="signal" className="w-10" />
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-carbon/60">
                    Barbería · Reserva en línea
                  </p>
                </div>

                <h1 className="mt-5 break-words text-balance font-display text-5xl leading-[0.93] tracking-[-0.03em] text-carbon sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
                  {negocio.nombre}
                </h1>

                {descripcion && (
                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-carbon/70">
                    {descripcion}
                  </p>
                )}

                <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-carbon/60">
                  Reserva tu cita en línea, sin llamadas ni esperas. Elige
                  servicio, fecha y hora en segundos.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href={`/${slug}/reservar`}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-signal px-6 text-[15px] font-semibold text-carbon transition-[transform,box-shadow] duration-150 ease-ui hover:shadow-[0_14px_30px_-14px_rgba(21,145,234,0.9)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                  >
                    Reservar cita
                    <IconoFlecha />
                  </Link>

                  {hayHorario && (
                    <a
                      href="#horario"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-carbon/15 px-6 text-[15px] font-medium text-carbon transition-colors hover:border-carbon/30 hover:bg-carbon/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                    >
                      Ver horario
                    </a>
                  )}
                </div>

                <dl className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-carbon/10 pt-6">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-carbon/60">
                      Servicios
                    </dt>
                    <dd className="mt-1 font-display text-xl leading-none text-carbon">
                      {servicios.length > 0 ? servicios.length : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-carbon/60">
                      Desde
                    </dt>
                    <dd className="mt-1 font-display text-xl leading-none text-carbon">
                      {precioMin !== null ? `$${precioMin}` : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-carbon/60">
                      Reserva
                    </dt>
                    <dd className="mt-1 font-display text-xl leading-none text-carbon">
                      En línea
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="relative motion-safe:animate-fade-up">
                <div className="group relative hidden aspect-[4/5] overflow-hidden rounded-2xl border border-carbon/10 bg-carbon lg:block">
                  <Image
                    src="/images/hero-barbero.jpg"
                    alt="Barbero cortando el cabello a un cliente en la barbería"
                    fill
                    priority
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover grayscale contrast-[1.05] transition-transform duration-700 ease-ui motion-safe:group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-carbon/40 via-transparent to-transparent"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-canvas/20 bg-carbon/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-canvas backdrop-blur-sm">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-signal"
                      aria-hidden="true"
                    />
                    En vivo
                  </span>
                </div>

                <div className="mt-4 lg:absolute lg:-bottom-6 lg:-left-6 lg:mt-0 lg:w-[min(21rem,calc(100%-2rem))]">
                  <LiveStatusCard slug={slug} />
                </div>
              </div>
            </div>
          </section>

          <section
            id="como-funciona"
            aria-labelledby="como-funciona-titulo"
            className="scroll-mt-24 border-t border-carbon/10 bg-carbon/[0.025]"
          >
            <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
              <div className="reveal flex flex-wrap items-end justify-between gap-4">
                <div>
                  <LineaBarberia variant="signal" className="w-10" />
                  <h2
                    id="como-funciona-titulo"
                    className="mt-4 font-display text-4xl leading-tight tracking-[-0.01em] text-carbon sm:text-5xl"
                  >
                    Cómo funciona
                  </h2>
                </div>
                <p className="max-w-xs text-sm leading-relaxed text-carbon/60">
                  Tres pasos y listo. Sin llamadas ni esperas.
                </p>
              </div>

              <ol className="reveal mt-10 grid gap-8 border-t border-carbon/10 pt-8 sm:grid-cols-3 sm:gap-10">
                {pasosReserva.map((paso, indice) => (
                  <li key={paso.titulo}>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs tabular-nums text-carbon/60">
                        {String(indice + 1).padStart(2, "0")}
                      </span>
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-signal"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-3 font-display text-2xl leading-snug text-carbon">
                      {paso.titulo}
                    </h3>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-carbon/60">
                      {paso.detalle}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="reveal mt-10">
                <Link
                  href={`/${slug}/reservar`}
                  className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-carbon underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-carbon/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  Reservar cita
                  <IconoFlecha />
                </Link>
              </div>
            </div>
          </section>

          <section
            id="servicios"
            aria-labelledby="servicios-titulo"
            className="scroll-mt-24 border-t border-carbon/10"
          >
            <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
              <div className="reveal flex flex-wrap items-end justify-between gap-4">
                <div>
                  <LineaBarberia variant="signal" className="w-10" />
                  <h2
                    id="servicios-titulo"
                    className="mt-4 font-display text-4xl leading-tight tracking-[-0.01em] text-carbon sm:text-5xl"
                  >
                    Servicios
                  </h2>
                </div>
                <p className="max-w-xs text-sm leading-relaxed text-carbon/60">
                  Precios y duración aproximada. Elige tu servicio y reserva en
                  línea.
                </p>
              </div>

              {servicios.length > 0 ? (
                <ol className="reveal mt-10 border-y border-carbon/10">
                  {servicios.map((servicio, indice) => {
                    const descripcionServicio = servicio.descripcion?.trim();

                    return (
                      <li
                        key={servicio.id}
                        className="border-b border-carbon/10 last:border-b-0"
                      >
                        <Link
                          href={`/${slug}/reservar`}
                          className="group grid gap-3 py-6 transition-colors duration-200 ease-ui hover:bg-signal/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-5 sm:py-7"
                        >
                          <span className="font-mono text-xs tabular-nums text-carbon/60 transition-colors group-hover:text-carbon">
                            {String(indice + 1).padStart(2, "0")}
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-baseline gap-3">
                              <h3 className="font-display text-2xl leading-snug text-carbon sm:text-[1.7rem]">
                                {servicio.nombre}
                              </h3>
                              <span
                                aria-hidden="true"
                                className="hidden flex-1 border-b border-dotted border-carbon/25 sm:block"
                              />
                              <span className="font-mono text-base font-medium tabular-nums text-carbon sm:hidden">
                                ${servicio.precio}
                              </span>
                            </div>

                            {descripcionServicio && (
                              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-carbon/60">
                                {descripcionServicio}
                              </p>
                            )}

                            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-carbon/60">
                              {servicio.duracion_minutos} min
                            </p>
                          </div>

                          <div className="hidden items-center gap-4 sm:flex">
                            <span className="font-mono text-lg font-medium tabular-nums text-carbon">
                              ${servicio.precio}
                            </span>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-carbon/15 text-carbon transition-[background-color,border-color,color,transform] duration-200 ease-ui group-hover:-translate-y-0.5 group-hover:border-signal group-hover:bg-signal group-hover:text-carbon">
                              <IconoFlecha />
                            </span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="mt-10 rounded-2xl border border-dashed border-carbon/20 px-5 py-8 text-sm leading-relaxed text-carbon/60">
                  Los servicios se están actualizando.{" "}
                  {telefono
                    ? "Llámanos para más información."
                    : "Vuelve pronto para reservar."}
                </p>
              )}

              <div className="mt-10">
                <Link
                  href={`/${slug}/reservar`}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-carbon px-6 text-[15px] font-semibold text-canvas transition-colors hover:bg-carbon/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
                >
                  Reservar cita
                  <IconoFlecha />
                </Link>
              </div>
            </div>
          </section>

          <section
            id="horario"
            aria-labelledby="horario-titulo"
            className="scroll-mt-24 bg-carbon text-canvas"
          >
            <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-24">
              <div className="reveal">
                <LineaBarberia variant="signal" className="w-10" />
                <h2
                  id="horario-titulo"
                  className="mt-4 font-display text-4xl leading-tight text-canvas sm:text-5xl"
                >
                  Horario
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-canvas/60">
                  Consulta los días de atención y reserva en línea. Llega
                  directo a la silla.
                </p>

                {hayHorario ? (
                  <HorarioSemanal dias={dias} />
                ) : (
                  <p className="mt-8 rounded-2xl border border-dashed border-canvas/20 px-5 py-6 text-sm leading-relaxed text-canvas/60">
                    El horario se está actualizando. Reserva en línea para
                    consultar los cupos disponibles.
                  </p>
                )}

                <div className="mt-8">
                  <Link
                    href={`/${slug}/reservar`}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-signal px-6 text-[15px] font-semibold text-carbon transition-[transform,box-shadow] duration-150 ease-ui hover:shadow-[0_14px_30px_-14px_rgba(21,145,234,0.9)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canvas focus-visible:ring-offset-2 focus-visible:ring-offset-carbon sm:w-auto"
                  >
                    Reservar cita
                    <IconoFlecha />
                  </Link>
                </div>
              </div>

              <section
                id="contacto"
                aria-labelledby="contacto-titulo"
                className="scroll-mt-24"
              >
                <LineaBarberia variant="signal" className="w-10" />
                <h2
                  id="contacto-titulo"
                  className="mt-4 font-display text-4xl leading-tight text-canvas sm:text-5xl"
                >
                  Contacto
                </h2>

                {hayContacto ? (
                  <div className="mt-8 space-y-5">
                    {direccion && (
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-canvas/50">
                          Dirección
                        </p>
                        <p className="mt-1.5 break-words text-[15px] leading-relaxed text-canvas/80">
                          {direccion}
                        </p>
                      </div>
                    )}

                    {telefonoEnlace && (
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-canvas/50">
                          Teléfono
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <a
                            href={telefonoEnlace}
                            className="inline-flex min-h-10 items-center font-mono text-[15px] tabular-nums text-signal underline-offset-4 transition-colors hover:text-canvas hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-carbon"
                          >
                            {telefono}
                          </a>

                          {whatsappEnlace && (
                            <a
                              href={whatsappEnlace}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center rounded-lg border border-canvas/20 px-3 text-[13px] font-medium text-canvas/80 transition-colors hover:border-signal hover:text-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-carbon"
                            >
                              WhatsApp
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {mapaEnlace && (
                      <div>
                        <a
                          href={mapaEnlace}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-canvas/20 px-4 text-[13px] font-medium text-canvas/80 transition-colors hover:border-signal hover:text-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-carbon"
                        >
                          Cómo llegar
                          <IconoFlecha />
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-8">
                    <p className="max-w-md text-sm leading-relaxed text-canvas/60">
                      La reserva en línea es la vía más rápida para contactarnos.
                      Elige tu servicio y horario y te esperamos en la silla.
                    </p>
                    <Link
                      href={`/${slug}/reservar`}
                      className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-signal underline-offset-4 transition-colors hover:text-canvas hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-carbon"
                    >
                      Reservar cita
                      <IconoFlecha />
                    </Link>
                  </div>
                )}

                <div className="mt-8 overflow-hidden rounded-2xl border border-canvas/10">
                  <div className="relative aspect-[4/5]">
                    <Image
                      src="/images/interior-barberia.jpg"
                      alt="Interior de la barbería con sillas y espejos"
                      fill
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      className="object-cover grayscale contrast-[1.05]"
                    />
                  </div>
                </div>
              </section>
            </div>
          </section>
        </main>

        <footer className="border-t border-carbon/10 bg-canvas">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-carbon/60">
                  Reserva en línea
                </p>
                <p className="mt-3 break-words font-display text-4xl leading-[0.95] tracking-[-0.02em] text-carbon sm:text-6xl">
                  {negocio.nombre}
                </p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-carbon/60">
                  {direccion ?? "Reserva tu cita en línea."}
                </p>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
                {telefonoEnlace && (
                  <a
                    href={telefonoEnlace}
                    className="inline-flex min-h-11 items-center font-mono text-[13px] tabular-nums text-carbon/60 transition-colors hover:text-carbon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                  >
                    {telefono}
                  </a>
                )}
                <Link
                  href={`/${slug}/reservar`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-carbon px-5 text-sm font-semibold text-canvas transition-colors hover:bg-carbon/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  Reservar cita
                  <IconoFlecha />
                </Link>
                <Link
                  href={`/${slug}/admin/login`}
                  className="inline-flex min-h-11 items-center text-[13px] text-carbon/60 transition-colors hover:text-carbon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  Acceso del negocio
                </Link>
              </div>
            </div>
          </div>
        </footer>

        <BarraReservaMovil slug={slug} />
      </div>
    </LiveStatusProvider>
  );
}
