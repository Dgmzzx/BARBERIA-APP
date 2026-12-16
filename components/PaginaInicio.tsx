import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BarraReservaMovil from "@/components/BarraReservaMovil";
import HorarioSemanal from "@/components/HorarioSemanal";
import {
  IconoInstagram,
  IconoTelefono,
  IconoUbicacion,
  IconoWhatsApp,
} from "@/components/IconosContacto";
import LineaBarberia from "@/components/LineaBarberia";
import Logo from "@/components/Logo";
import LiveStatusCard from "@/components/LiveStatusCard";
import LiveStatusProvider from "@/components/LiveStatusProvider";
import NavSecciones from "@/components/NavSecciones";
import { configuracionNegocio } from "@/lib/configuracion-negocio";
import { construirDias } from "@/lib/disponibilidad";
import {
  formatearPrecioRD,
  normalizarUrlExterna,
  telefonoInternacional,
  urlWhatsApp,
} from "@/lib/helpers";
import {
  existeArchivoPublico,
  listarImagenesPublicas,
} from "@/lib/public-assets";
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

function usuarioInstagram(url: string): string {
  try {
    const segmento = new URL(url).pathname.split("/").filter(Boolean)[0];
    return segmento ? `@${decodeURIComponent(segmento)}` : "Ver perfil";
  } catch {
    return "Ver perfil";
  }
}

export default async function PaginaInicio({ slug }: { slug: string }) {
  const negocio = await obtenerNegocioConHorarios(slug);

  if (!negocio) notFound();

  const servicios = await obtenerServiciosActivos(negocio.id);
  const dias = construirDias(negocio, negocio.horarios ?? []);
  const descripcion = negocio.descripcion?.trim();

  const config = configuracionNegocio;
  const whatsapp = config.whatsapp.trim();
  const telefono = config.telefono.trim();
  const direccion = config.direccion.trim();
  const googleMapsUrl = normalizarUrlExterna(config.googleMapsUrl);
  const googleMapsEmbedUrl = normalizarUrlExterna(config.googleMapsEmbedUrl);
  const instagramUrl = normalizarUrlExterna(config.instagramUrl);
  const nombreBarbero = config.barbero.nombre.trim();
  const fotoBarbero = config.barbero.foto.trim();
  const [fotosGaleria, hayFotoBarbero] = await Promise.all([
    listarImagenesPublicas("galeria"),
    fotoBarbero ? existeArchivoPublico(fotoBarbero) : Promise.resolve(false),
  ]);

  const telefonoEnlace =
    telefono && /^\d{7,15}$/.test(telefonoInternacional(telefono))
      ? `tel:+${telefonoInternacional(telefono)}`
      : null;
  const whatsappEnlace =
    whatsapp && /^\d{10,15}$/.test(telefonoInternacional(whatsapp))
      ? urlWhatsApp(whatsapp, "Hola, quiero información sobre sus servicios.")
      : null;
  const instagramUsuario = instagramUrl
    ? usuarioInstagram(instagramUrl)
    : null;
  const hayHorario = dias.length > 0;
  const hayContacto = Boolean(
    direccion ||
      telefonoEnlace ||
      whatsappEnlace ||
      googleMapsUrl ||
      instagramUrl,
  );
  const serviciosPortada = servicios.slice(0, 4);
  const columnasGaleria =
    fotosGaleria.length > 0 && fotosGaleria.length % 4 === 0
      ? "sm:grid-cols-3 lg:grid-cols-4"
      : "sm:grid-cols-3";
  const enlacesNav = [
    { href: "#servicios", label: "Servicios" },
    { href: "#como-funciona", label: "Cómo funciona" },
    ...(nombreBarbero ? [{ href: "#tu-barbero", label: "Tu barbero" }] : []),
    ...(fotosGaleria.length > 0
      ? [{ href: "#galeria", label: "Galería" }]
      : []),
    { href: "#horario", label: "Horario" },
    { href: "#contacto", label: "Contacto" },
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

  const claseTarjetaContacto =
    "flex min-h-[4.5rem] items-center gap-3 rounded-xl border border-canvas/15 bg-canvas/[0.04] p-4";
  const claseTarjetaContactoEnlace = `${claseTarjetaContacto} group transition-[border-color,background-color] duration-200 ease-ui hover:border-signal hover:bg-canvas/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-carbon`;
  const claseIconoContacto =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-signal text-carbon";
  const claseEtiquetaContacto =
    "block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-canvas/70";
  const claseValorContacto =
    "mt-0.5 block break-words text-[15px] leading-snug text-canvas transition-colors group-hover:text-signal";
  const claseEnlaceFooter =
    "inline-flex min-h-11 items-center gap-2 rounded-lg text-sm text-carbon/70 transition-colors hover:text-carbon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

  return (
    <LiveStatusProvider negocioId={negocio.id} dias={dias}>
      <div className="min-h-dvh bg-canvas pb-20 text-carbon sm:pb-0">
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
              className="flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <Logo height={28} priority alt="Barbería Wady" />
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
          <section className="relative mx-auto w-full max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8 lg:pb-14 lg:pt-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center lg:gap-10 xl:gap-12">
              <div className="motion-safe:animate-fade-up">
                <div className="flex items-center gap-3">
                  <LineaBarberia className="w-10" />
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-carbon/60">
                    Barbería · Reserva en línea
                  </p>
                </div>

                <h1 className="mt-4 break-words text-balance font-display text-[2.75rem] leading-[0.93] tracking-[-0.03em] text-carbon sm:text-6xl xl:text-7xl">
                  {negocio.nombre}
                </h1>

                {descripcion && (
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-carbon/75 sm:text-lg">
                    {descripcion}
                  </p>
                )}

                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-carbon/70 sm:text-[15px]">
                  Reserva tu cita en línea, sin llamadas ni esperas. Elige
                  servicio, fecha y hora en segundos.
                </p>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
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

                {serviciosPortada.length > 0 && (
                  <div className="mt-5 max-w-md border-t border-carbon/10 pt-4">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-carbon/60">
                      Servicios
                    </p>
                    <ul className="mt-1 divide-y divide-carbon/10">
                      {serviciosPortada.map((servicio) => (
                        <li
                          key={servicio.id}
                          className="flex items-baseline justify-between gap-3 py-2"
                        >
                          <span className="min-w-0 truncate text-sm font-medium text-carbon">
                            {servicio.nombre}
                          </span>
                          <span className="flex shrink-0 items-baseline gap-3 font-mono text-[11px] tabular-nums text-carbon/70">
                            <span>{servicio.duracion_minutos} min</span>
                            <span className="text-[13px] font-medium text-carbon">
                              {formatearPrecioRD(servicio.precio)}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                    {servicios.length > serviciosPortada.length && (
                      <a
                        href="#servicios"
                        className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-carbon underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-carbon/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                      >
                        Ver todos los servicios
                        <IconoFlecha />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="relative motion-safe:animate-fade-up">
                <div className="group relative hidden aspect-[4/5] overflow-hidden rounded-2xl border border-carbon/10 bg-carbon lg:block">
                  <Image
                    src="/images/hero-barbero.jpg"
                    alt="Barbero cortando el cabello a un cliente en la barbería"
                    fill
                    priority
                    sizes="(min-width: 1024px) 35vw, 100vw"
                    className="object-cover grayscale contrast-[1.05] transition-transform duration-700 ease-ui motion-safe:group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-carbon/40 via-transparent to-transparent"
                  />
                </div>

                <div className="mt-3 lg:absolute lg:-bottom-5 lg:-left-5 lg:mt-0 lg:w-[min(21rem,calc(100%-2rem))]">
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
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
              <div className="reveal flex flex-wrap items-end justify-between gap-4">
                <div>
                  <LineaBarberia className="w-10" />
                  <h2
                    id="como-funciona-titulo"
                    className="mt-3 font-display text-3xl leading-tight tracking-[-0.01em] text-carbon sm:text-4xl"
                  >
                    Cómo funciona
                  </h2>
                </div>
                <p className="max-w-xs text-sm leading-relaxed text-carbon/60">
                  Tres pasos y listo. Sin llamadas ni esperas.
                </p>
              </div>

              <ol className="reveal mt-6 grid gap-4 border-t border-carbon/10 pt-6 sm:grid-cols-3 sm:gap-8">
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
                    <h3 className="mt-2 font-display text-xl leading-snug text-carbon">
                      {paso.titulo}
                    </h3>
                    <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-carbon/60">
                      {paso.detalle}
                    </p>
                  </li>
                ))}
              </ol>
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
                  <LineaBarberia className="w-10" />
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
                                {formatearPrecioRD(servicio.precio)}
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
                              {formatearPrecioRD(servicio.precio)}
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

          {nombreBarbero && (
            <section
              id="tu-barbero"
              aria-labelledby="tu-barbero-titulo"
              className="scroll-mt-24 border-t border-carbon/10"
            >
              <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
                <div
                  className={`reveal grid overflow-hidden rounded-2xl border border-carbon/10 bg-carbon ${
                    hayFotoBarbero
                      ? "lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
                      : ""
                  }`}
                >
                  {hayFotoBarbero && (
                    <div className="relative aspect-[4/5] lg:aspect-auto lg:min-h-[30rem]">
                      <Image
                        src={fotoBarbero}
                        alt={`Retrato de ${nombreBarbero}`}
                        fill
                        sizes="(min-width: 1024px) 42vw, 100vw"
                        className="object-cover grayscale contrast-[1.05]"
                      />
                    </div>
                  )}

                  <div className="flex flex-col justify-between gap-10 p-6 sm:p-10 lg:p-12">
                    <div className="flex items-center gap-3">
                      <LineaBarberia className="w-10" />
                      <h2
                        id="tu-barbero-titulo"
                        className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-canvas/80"
                      >
                        Tu barbero
                      </h2>
                    </div>

                    <p
                      className={`break-words font-display leading-[0.9] tracking-[-0.03em] text-canvas ${
                        hayFotoBarbero
                          ? "text-6xl sm:text-7xl lg:text-8xl"
                          : "text-7xl sm:text-8xl lg:text-9xl"
                      }`}
                    >
                      {nombreBarbero}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {fotosGaleria.length > 0 && (
            <section
              id="galeria"
              aria-labelledby="galeria-titulo"
              className="scroll-mt-24 border-t border-carbon/10"
            >
              <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
                <div className="reveal flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <LineaBarberia className="w-10" />
                    <h2
                      id="galeria-titulo"
                      className="mt-4 font-display text-4xl leading-tight tracking-[-0.01em] text-carbon sm:text-5xl"
                    >
                      Galería
                    </h2>
                  </div>
                  <p className="max-w-xs text-sm leading-relaxed text-carbon/60">
                    Cortes y trabajos recientes.
                  </p>
                </div>

                <ul
                  className={`reveal mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 ${columnasGaleria}`}
                >
                  {fotosGaleria.map((foto, indice) => (
                    <li
                      key={foto}
                      className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-carbon/10 bg-carbon/[0.04]"
                    >
                      <Image
                        src={foto}
                        alt={`Trabajo de barbería en ${negocio.nombre}, foto ${indice + 1}`}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        className="object-cover grayscale contrast-[1.05] transition-transform duration-500 ease-ui motion-safe:group-hover:scale-[1.03]"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <section
            id="horario"
            aria-labelledby="horario-titulo"
            className="scroll-mt-24 bg-carbon text-canvas"
          >
            <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-24">
              <div className="reveal">
                <LineaBarberia className="w-10" />
                <h2
                  id="horario-titulo"
                  className="mt-4 font-display text-4xl leading-tight text-canvas sm:text-5xl"
                >
                  Horario
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-canvas/80">
                  Consulta los días de atención y reserva en línea. Llega
                  directo a la silla.
                </p>

                {hayHorario ? (
                  <HorarioSemanal dias={dias} />
                ) : (
                  <p className="mt-8 rounded-2xl border border-dashed border-canvas/20 px-5 py-6 text-sm leading-relaxed text-canvas/80">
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
                <LineaBarberia className="w-10" />
                <h2
                  id="contacto-titulo"
                  className="mt-4 font-display text-4xl leading-tight text-canvas sm:text-5xl"
                >
                  Contacto
                </h2>

                {hayContacto ? (
                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    {direccion &&
                      (googleMapsUrl ? (
                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={claseTarjetaContactoEnlace}
                        >
                          <span className={claseIconoContacto}>
                            <IconoUbicacion />
                          </span>
                          <span className="min-w-0">
                            <span className={claseEtiquetaContacto}>
                              Dirección
                            </span>
                            <span className={claseValorContacto}>
                              {direccion}
                            </span>
                          </span>
                        </a>
                      ) : (
                        <div className={claseTarjetaContacto}>
                          <span className={claseIconoContacto}>
                            <IconoUbicacion />
                          </span>
                          <span className="min-w-0">
                            <span className={claseEtiquetaContacto}>
                              Dirección
                            </span>
                            <span className={claseValorContacto}>
                              {direccion}
                            </span>
                          </span>
                        </div>
                      ))}

                    {googleMapsUrl && !direccion && (
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={claseTarjetaContactoEnlace}
                      >
                        <span className={claseIconoContacto}>
                          <IconoUbicacion />
                        </span>
                        <span className="min-w-0">
                          <span className={claseEtiquetaContacto}>
                            Ubicación
                          </span>
                          <span className={claseValorContacto}>
                            Ver en Google Maps
                          </span>
                        </span>
                      </a>
                    )}

                    {whatsappEnlace && (
                      <a
                        href={whatsappEnlace}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={claseTarjetaContactoEnlace}
                      >
                        <span className={claseIconoContacto}>
                          <IconoWhatsApp />
                        </span>
                        <span className="min-w-0">
                          <span className={claseEtiquetaContacto}>
                            WhatsApp
                          </span>
                          <span
                            className={`${claseValorContacto} font-mono tabular-nums`}
                          >
                            {whatsapp}
                          </span>
                        </span>
                      </a>
                    )}

                    {telefonoEnlace && (
                      <a
                        href={telefonoEnlace}
                        className={claseTarjetaContactoEnlace}
                      >
                        <span className={claseIconoContacto}>
                          <IconoTelefono />
                        </span>
                        <span className="min-w-0">
                          <span className={claseEtiquetaContacto}>
                            Teléfono
                          </span>
                          <span
                            className={`${claseValorContacto} font-mono tabular-nums`}
                          >
                            {telefono}
                          </span>
                        </span>
                      </a>
                    )}

                    {instagramUrl && (
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={claseTarjetaContactoEnlace}
                      >
                        <span className={claseIconoContacto}>
                          <IconoInstagram />
                        </span>
                        <span className="min-w-0">
                          <span className={claseEtiquetaContacto}>
                            Instagram
                          </span>
                          <span className={claseValorContacto}>
                            {instagramUsuario}
                          </span>
                        </span>
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="mt-8">
                    <p className="max-w-md text-sm leading-relaxed text-canvas/80">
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

                {googleMapsEmbedUrl ? (
                  <div className="mt-6 overflow-hidden rounded-2xl border border-canvas/15 bg-canvas/[0.04]">
                    <div className="relative aspect-[4/3] sm:aspect-video">
                      <iframe
                        src={googleMapsEmbedUrl}
                        title={`Ubicación de ${negocio.nombre} en Google Maps`}
                        loading="lazy"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        className="absolute inset-0 h-full w-full border-0"
                      />
                    </div>
                  </div>
                ) : (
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
                )}
              </section>
            </div>
          </section>
        </main>

        <footer className="border-t border-carbon/10 bg-canvas">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 max-w-md">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-carbon/60">
                  Reserva en línea
                </p>
                <p className="mt-3 break-words font-display text-4xl leading-[0.95] tracking-[-0.02em] text-carbon sm:text-5xl">
                  {negocio.nombre}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-carbon/70">
                  {nombreBarbero
                    ? `Atendido por ${nombreBarbero}.`
                    : "Reserva tu cita en línea."}
                </p>
                {direccion && (
                  <p className="mt-1 text-sm leading-relaxed text-carbon/60">
                    {direccion}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-6 lg:items-end">
                {(whatsappEnlace ||
                  telefonoEnlace ||
                  instagramUrl ||
                  googleMapsUrl) && (
                  <nav aria-label="Contacto y redes">
                    <ul className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-1 lg:max-w-md lg:justify-end">
                      {whatsappEnlace && (
                        <li>
                          <a
                            href={whatsappEnlace}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Escribir por WhatsApp"
                            className={claseEnlaceFooter}
                          >
                            <IconoWhatsApp className="h-4 w-4 shrink-0 text-signal" />
                            <span>WhatsApp</span>
                          </a>
                        </li>
                      )}
                      {telefonoEnlace && (
                        <li>
                          <a
                            href={telefonoEnlace}
                            aria-label={`Llamar al ${telefono}`}
                            className={claseEnlaceFooter}
                          >
                            <IconoTelefono className="h-4 w-4 shrink-0 text-signal" />
                            <span className="font-mono tabular-nums">
                              {telefono}
                            </span>
                          </a>
                        </li>
                      )}
                      {instagramUrl && (
                        <li>
                          <a
                            href={instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={claseEnlaceFooter}
                          >
                            <IconoInstagram className="h-4 w-4 shrink-0 text-signal" />
                            <span>{instagramUsuario ?? "Instagram"}</span>
                          </a>
                        </li>
                      )}
                      {googleMapsUrl && (
                        <li>
                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={claseEnlaceFooter}
                          >
                            <IconoUbicacion className="h-4 w-4 shrink-0 text-signal" />
                            <span>Ver ubicación en Google Maps</span>
                          </a>
                        </li>
                      )}
                    </ul>
                  </nav>
                )}

                <Link
                  href={`/${slug}/reservar`}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-carbon px-5 text-sm font-semibold text-canvas transition-colors hover:bg-carbon/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
                >
                  Reservar cita
                  <IconoFlecha />
                </Link>
              </div>
            </div>

            <div className="mt-10 border-t border-carbon/10 pt-6">
              <p className="text-[13px] text-carbon/60">
                © {new Date().getFullYear()} {negocio.nombre}
              </p>
            </div>
          </div>
        </footer>

        <BarraReservaMovil slug={slug} />
      </div>
    </LiveStatusProvider>
  );
}
