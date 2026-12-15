"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { crearClienteSupabase } from "@/lib/supabase/client";
import { fechaLocal, generarHoras, sumarDias } from "@/lib/disponibilidad";
import type { Negocio, Servicio, Horario } from "@/lib/types";
import {
  formatearHora12h,
  formatearFechaLarga,
  obtenerRangosDelDia,
  normalizarTelefono,
  sanearTelefonoInput,
  validarTelefono,
  validarEmail,
  telefonoInternacional,
  urlWhatsApp,
} from "@/lib/helpers";

type Paso = "servicio" | "horario" | "datos" | "confirmado";
type PasoVisible = "servicio" | "horario" | "datos";
type CampoDatos = "nombre" | "telefono" | "correo";

const TITULOS_PASO: Record<1 | 2 | 3, string> = {
  1: "Servicio",
  2: "Fecha y hora",
  3: "Tus datos",
};

const PASOS = [
  { id: "servicio", numero: 1, titulo: "Servicio" },
  { id: "horario", numero: 2, titulo: "Fecha y hora" },
  { id: "datos", numero: 3, titulo: "Tus datos" },
] as const;

const DIAS_VISIBLES = 14;

const claseCampo =
  "w-full rounded-xl border border-carbon/15 bg-canvas px-4 py-3 text-base text-carbon caret-signal outline-none transition-[border-color,box-shadow,background-color] duration-200 ease-ui placeholder:text-carbon/40 focus:border-signal focus:ring-2 focus:ring-signal/25";

const claseFoco =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

const claseBotonPrimario =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-signal px-6 text-[15px] font-semibold text-carbon transition-[transform,box-shadow,opacity] duration-150 ease-ui hover:shadow-[0_14px_30px_-14px_rgba(21,145,234,0.9)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";

const claseBotonSecundario =
  "inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-carbon/15 bg-canvas px-5 text-[15px] font-medium text-carbon transition-[background-color,border-color,transform] duration-150 ease-ui hover:border-carbon/30 hover:bg-carbon/[0.03] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40";

const claseEtiqueta = "block text-[13px] font-medium text-carbon/80";

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatoCalendario(fecha: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}${pad(fecha.getMonth() + 1)}${pad(
    fecha.getDate(),
  )}T${pad(fecha.getHours())}${pad(fecha.getMinutes())}00`;
}

function IconoCheck({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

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

function AvisoError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 text-[13px] leading-relaxed text-red-700"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      {children}
    </p>
  );
}

export default function BookingForm({
  negocio,
  servicios,
  horarios: horariosProp,
}: {
  negocio: Negocio;
  servicios: Servicio[];
  horarios: Horario[];
}) {
  const [paso, setPaso] = useState<Paso>("servicio");
  const [servicioElegido, setServicioElegido] = useState<Servicio | null>(null);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [notas, setNotas] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [horasOcupadas, setHorasOcupadas] = useState<string[]>([]);
  const [horasPosibles, setHorasPosibles] = useState<string[]>([]);
  const [cargandoHoras, setCargandoHoras] = useState(false);
  const [fechaInvalida, setFechaInvalida] = useState("");
  const [bloqueos, setBloqueos] = useState<Set<string>>(new Set());
  const [tocados, setTocados] = useState<Partial<Record<CampoDatos, boolean>>>(
    {},
  );
  const [intentado, setIntentado] = useState(false);

  const ahora = new Date();
  const fechaDeHoy = fechaLocal(ahora);
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
  const horasDisponibles = horasPosibles.filter((h) => {
    if (horasOcupadas.includes(h)) return false;
    if (fecha === fechaDeHoy) {
      const [hh, mm] = h.split(":").map(Number);
      if (hh * 60 + mm <= minutosActuales) return false;
    }
    return true;
  });
  const horarios = horariosProp;

  const solicitudFechaRef = useRef(0);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const tituloPasoRef = useRef<HTMLHeadingElement>(null);
  const tituloConfirmadoRef = useRef<HTMLHeadingElement>(null);
  const pasoAnterior = useRef<Paso>(paso);

  const direccion = negocio.direccion?.trim();
  const telefonoNegocio = negocio.telefono?.trim();
  const telefonoEnlace = telefonoNegocio
    ? `tel:+${telefonoInternacional(telefonoNegocio)}`
    : null;
  const whatsappEnlace =
    telefonoNegocio && telefonoInternacional(telefonoNegocio).length >= 10
      ? urlWhatsApp(telefonoNegocio, "Hola, quiero información sobre mi reserva.")
      : null;
  const mapaEnlace = direccion
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`
    : null;

  const pasoMostrado: PasoVisible =
    paso === "datos" && servicioElegido && fecha && hora && !fechaInvalida
      ? "datos"
      : paso !== "servicio" && servicioElegido
        ? "horario"
        : "servicio";

  const pasoActual: 1 | 2 | 3 =
    pasoMostrado === "datos" ? 3 : pasoMostrado === "horario" ? 2 : 1;

  useEffect(() => {
    let activo = true;
    const supabase = crearClienteSupabase();
    const desde = fechaLocal(new Date());
    const hasta = fechaLocal(sumarDias(new Date(), DIAS_VISIBLES - 1));

    supabase
      .from("bloqueos")
      .select("fecha")
      .eq("negocio_id", negocio.id)
      .gte("fecha", desde)
      .lte("fecha", hasta)
      .then(({ data }) => {
        if (!activo || !data) return;
        setBloqueos(new Set(data.map((bloqueo) => bloqueo.fecha as string)));
      });

    return () => {
      activo = false;
    };
  }, [negocio.id]);

  useEffect(() => {
    if (pasoAnterior.current === paso) return;
    pasoAnterior.current = paso;

    if (paso === "confirmado") {
      tituloConfirmadoRef.current?.focus();
      return;
    }

    const reducirMovimiento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    contenedorRef.current?.scrollIntoView({
      behavior: reducirMovimiento ? "auto" : "smooth",
      block: "start",
    });
    tituloPasoRef.current?.focus({ preventScroll: true });
  }, [paso]);

  const fechaObj = fecha ? new Date(`${fecha}T12:00:00`) : null;
  const fechaFormateada = fechaObj
    ? fechaObj.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const diasVisibles = Array.from({ length: DIAS_VISIBLES }, (_, indice) => {
    const fechaDia = sumarDias(ahora, indice);
    const fechaTexto = fechaLocal(fechaDia);
    const laborable = diaEsLaborable(fechaTexto);
    const bloqueado = bloqueos.has(fechaTexto);
    const disponible = laborable && !bloqueado;
    const etiqueta =
      indice === 0
        ? "Hoy"
        : indice === 1
          ? "Mañana"
          : capitalizar(format(fechaDia, "EEE", { locale: es }).replace(".", ""));
    const numero = format(fechaDia, "d");
    const mes = format(fechaDia, "MMM", { locale: es }).replace(".", "");
    const detalle = bloqueado ? "Bloqueado" : !laborable ? "Cerrado" : mes;
    const fechaLarga = capitalizar(
      format(fechaDia, "EEEE d 'de' MMMM", { locale: es }),
    );
    const ariaLabel = `${fechaLarga}${
      bloqueado ? ", bloqueado" : !laborable ? ", cerrado" : ""
    }`;

    return {
      fechaTexto,
      etiqueta,
      numero,
      detalle,
      disponible,
      ariaLabel,
    };
  });

  const gruposHoras: { titulo: string; horas: string[] }[] = [
    {
      titulo: "Mañana",
      horas: horasDisponibles.filter(
        (h) => parseInt(h.slice(0, 2), 10) < 12,
      ),
    },
    {
      titulo: "Tarde",
      horas: horasDisponibles.filter(
        (h) => parseInt(h.slice(0, 2), 10) >= 12,
      ),
    },
  ].filter((grupo) => grupo.horas.length > 0);

  function diaEsLaborable(fechaStr: string): boolean {
    const d = new Date(`${fechaStr}T12:00:00`);
    const jsDay = d.getDay();
    const diaLocal = jsDay === 0 ? 7 : jsDay;
    return horarios.some((h) => h.dia_semana === diaLocal);
  }

  async function fechaEstaBloqueada(fechaStr: string): Promise<boolean> {
    const supabase = crearClienteSupabase();
    const { data } = await supabase
      .from("bloqueos")
      .select("id")
      .eq("negocio_id", negocio.id)
      .eq("fecha", fechaStr)
      .maybeSingle();
    return !!data;
  }

  async function alElegirFecha(nuevaFecha: string) {
    const solicitud = solicitudFechaRef.current + 1;
    solicitudFechaRef.current = solicitud;

    setFecha(nuevaFecha);
    setHora("");
    setError("");
    setHorasOcupadas([]);
    setHorasPosibles([]);
    setFechaInvalida("");

    if (!nuevaFecha) {
      setCargandoHoras(false);
      return;
    }

    if (!diaEsLaborable(nuevaFecha)) {
      setFechaInvalida("Ese día no es laborable. Elige otra fecha.");
      setCargandoHoras(false);
      return;
    }

    const bloqueada = bloqueos.has(nuevaFecha)
      ? true
      : await fechaEstaBloqueada(nuevaFecha);
    if (solicitudFechaRef.current !== solicitud) return;

    if (bloqueada) {
      setBloqueos((prev) => new Set(prev).add(nuevaFecha));
      setFechaInvalida(
        "Ese día está bloqueado (vacaciones, feriado…). Elige otra fecha.",
      );
      setCargandoHoras(false);
      return;
    }

    const d = new Date(`${nuevaFecha}T12:00:00`);
    const diaLocal = d.getDay() === 0 ? 7 : d.getDay();
    const rangos = obtenerRangosDelDia(horarios, diaLocal);
    setHorasPosibles(rangos.length > 0 ? generarHoras(rangos) : []);

    setCargandoHoras(true);

    const supabase = crearClienteSupabase();
    const { data } = await supabase
      .from("citas")
      .select("hora")
      .eq("negocio_id", negocio.id)
      .eq("fecha", nuevaFecha)
      .neq("estado", "cancelada");

    if (solicitudFechaRef.current !== solicitud) return;

    setHorasOcupadas((data ?? []).map((c) => c.hora.slice(0, 5)));
    setCargandoHoras(false);
  }

  function errorEnCampo(campo: CampoDatos): string | null {
    if (!intentado && !tocados[campo]) return null;

    if (campo === "nombre") {
      const nombreLimpio = nombre.trim();
      if (!nombreLimpio) return "Escribe tu nombre para apartar tu cita.";
      if (nombreLimpio.length < 2) {
        return "El nombre debe tener al menos 2 caracteres.";
      }
    }

    if (campo === "telefono") {
      const telefonoNormalizado = normalizarTelefono(telefono);
      if (!telefonoNormalizado) return "Escribe tu número de WhatsApp.";
      if (!validarTelefono(telefonoNormalizado)) {
        return "El teléfono debe tener 10 dígitos.";
      }
    }

    if (campo === "correo") {
      const correoLimpio = correo.trim();
      if (correoLimpio && !validarEmail(correoLimpio)) {
        return "Escribe un correo válido o déjalo vacío.";
      }
    }

    return null;
  }

  const errorNombre = errorEnCampo("nombre");
  const errorTelefono = errorEnCampo("telefono");
  const errorCorreo = errorEnCampo("correo");

  function irAPaso(destino: PasoVisible) {
    setError("");
    if (destino === "servicio") {
      setPaso("servicio");
      return;
    }
    if (destino === "horario" && servicioElegido) {
      setPaso("horario");
      return;
    }
    if (
      destino === "datos" &&
      servicioElegido &&
      fecha &&
      hora &&
      !fechaInvalida
    ) {
      setPaso("datos");
    }
  }

  function pasoHabilitado(destino: PasoVisible): boolean {
    if (destino === "servicio") return true;
    if (destino === "horario") return Boolean(servicioElegido);
    return Boolean(servicioElegido && fecha && hora && !fechaInvalida);
  }

  async function confirmarCita() {
    const nombreLimpio = nombre.trim();
    const telefonoNormalizado = normalizarTelefono(telefono);
    const correoLimpio = correo.trim();

    if (!servicioElegido || !fecha || !hora) return;

    setIntentado(true);

    if (!nombreLimpio || nombreLimpio.length < 2) {
      document.getElementById("nombre-reserva")?.focus();
      return;
    }
    if (!validarTelefono(telefonoNormalizado)) {
      document.getElementById("telefono-reserva")?.focus();
      return;
    }
    if (correoLimpio && !validarEmail(correoLimpio)) {
      document.getElementById("correo-reserva")?.focus();
      return;
    }

    setEnviando(true);
    setError("");

    try {
      const respuesta = await fetch("/api/citas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          negocio_id: negocio.id,
          servicio_id: servicioElegido.id,
          nombre_cliente: nombreLimpio,
          telefono_cliente: telefonoNormalizado,
          correo_cliente: correoLimpio || null,
          notas_cliente: notas.trim() || null,
          fecha,
          hora,
        }),
      });

      if (!respuesta.ok) {
        const data = await respuesta.json().catch(() => null);
        const mensaje =
          data?.error ?? "No se pudo reservar la cita. Intenta de nuevo.";
        if (respuesta.status === 409) {
          setPaso("horario");
          await alElegirFecha(fecha);
          setError(mensaje);
          return;
        }
        setError(mensaje);
        return;
      }

      setPaso("confirmado");
    } catch {
      setError(
        "No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  }

  function reiniciarFormulario() {
    setServicioElegido(null);
    setFecha("");
    setHora("");
    setNombre("");
    setTelefono("");
    setCorreo("");
    setNotas("");
    setError("");
    setEnviando(false);
    setHorasOcupadas([]);
    setHorasPosibles([]);
    setCargandoHoras(false);
    setFechaInvalida("");
    setTocados({});
    setIntentado(false);
    setPaso("servicio");
  }

  if (paso === "confirmado") {
    const inicio = new Date(`${fecha}T${hora}:00`);
    const fin = servicioElegido
      ? new Date(inicio.getTime() + servicioElegido.duracion_minutos * 60000)
      : inicio;
    const enlaceCalendario = servicioElegido
      ? (() => {
          const url = new URL("https://calendar.google.com/calendar/render");
          url.searchParams.set("action", "TEMPLATE");
          url.searchParams.set(
            "text",
            `${servicioElegido.nombre} · ${negocio.nombre}`,
          );
          url.searchParams.set(
            "dates",
            `${formatoCalendario(inicio)}/${formatoCalendario(fin)}`,
          );
          url.searchParams.set(
            "details",
            [
              `Servicio: ${servicioElegido.nombre}`,
              `Duración aproximada: ${servicioElegido.duracion_minutos} min`,
              `Total: $${servicioElegido.precio}`,
              `Negocio: ${negocio.nombre}`,
            ].join("\n"),
          );
          if (direccion) url.searchParams.set("location", direccion);
          return url.toString();
        })()
      : null;

    return (
      <div className="mx-auto max-w-2xl">
        <div
          role="status"
          aria-label="Reserva confirmada"
          className="overflow-hidden rounded-2xl border border-carbon/10 bg-canvas shadow-[0_28px_70px_-48px_rgba(17,17,17,0.4)] motion-safe:animate-fade-up"
        >
          <div className="h-1 w-full bg-signal" aria-hidden="true" />
          <div className="p-6 text-center sm:p-9">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-signal text-carbon">
              <IconoCheck className="h-6 w-6" />
            </div>

            <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-carbon/60">
              Reserva confirmada
            </p>
            <h2
              ref={tituloConfirmadoRef}
              tabIndex={-1}
              className="mt-2 text-balance font-display text-3xl leading-tight tracking-[-0.01em] text-carbon outline-none sm:text-4xl"
            >
              {nombre.trim()}, te esperamos en la silla
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-carbon/60">
              Guarda esta pantalla como comprobante de tu cita.
            </p>

            <dl className="mt-7 rounded-2xl border border-carbon/10 px-4 text-left sm:px-5">
              <div className="flex items-start justify-between gap-4 border-b border-carbon/10 py-3.5">
                <dt className="pt-0.5 text-[13px] text-carbon/60">Servicio</dt>
                <dd className="text-right">
                  <span className="block break-words text-[15px] font-medium text-carbon">
                    {servicioElegido?.nombre}
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-carbon/60">
                    ≈ {servicioElegido?.duracion_minutos} min
                  </span>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-carbon/10 py-3.5">
                <dt className="text-[13px] text-carbon/60">Fecha</dt>
                <dd className="text-right text-[15px] text-carbon">
                  {fechaFormateada}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-carbon/10 py-3.5">
                <dt className="text-[13px] text-carbon/60">Hora</dt>
                <dd className="font-mono text-[15px] font-medium tabular-nums text-carbon">
                  {formatearHora12h(hora)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-[13px] text-carbon/60">Total</dt>
                <dd className="font-mono text-[15px] font-semibold tabular-nums text-carbon">
                  ${servicioElegido?.precio}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              {enlaceCalendario && (
                <a
                  href={enlaceCalendario}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${claseBotonPrimario} ${claseFoco} sm:w-auto`}
                >
                  Agregar a Google Calendar
                </a>
              )}
              {mapaEnlace && (
                <a
                  href={mapaEnlace}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${claseBotonSecundario} ${claseFoco} w-full sm:w-auto`}
                >
                  Cómo llegar
                </a>
              )}
            </div>

            <div className="mt-5 border-t border-carbon/10 pt-5">
              <button
                type="button"
                onClick={reiniciarFormulario}
                className={`${claseBotonSecundario} ${claseFoco} w-full`}
              >
                Reservar otra cita
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={contenedorRef} className="scroll-mt-24 lg:scroll-mt-28">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
        <div className="overflow-hidden rounded-2xl border border-carbon/10 bg-canvas shadow-[0_28px_70px_-52px_rgba(17,17,17,0.4)]">
          <div className="p-5 sm:p-7 lg:p-8">
            <nav aria-label="Pasos de la reserva" className="mb-7 sm:mb-9">
              <div className="flex items-center gap-2">
                {PASOS.map((p, indice) => {
                  const esActual = pasoActual === p.numero;
                  const completado = p.numero < pasoActual;
                  const habilitado = pasoHabilitado(p.id);

                  return (
                    <Fragment key={p.id}>
                      <button
                        type="button"
                        onClick={() => irAPaso(p.id)}
                        disabled={!habilitado || esActual}
                        aria-current={esActual ? "step" : undefined}
                        aria-label={`Paso ${p.numero} de 3: ${p.titulo}`}
                        className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg py-1 text-left transition-opacity duration-150 ease-ui disabled:cursor-default ${claseFoco} ${
                          habilitado ? "" : "opacity-45"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] tabular-nums transition-colors duration-200 ease-ui ${
                            esActual
                              ? "border-signal bg-signal text-carbon"
                              : completado
                                ? "border-carbon bg-carbon text-canvas"
                                : "border-carbon/20 bg-canvas text-carbon/60"
                          }`}
                        >
                          {completado ? <IconoCheck /> : p.numero}
                        </span>
                        <span
                          className={`hidden truncate text-[13px] font-medium sm:block ${
                            esActual || completado
                              ? "text-carbon"
                              : "text-carbon/60"
                          }`}
                        >
                          {p.titulo}
                        </span>
                      </button>
                      {indice < PASOS.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={`h-px w-4 shrink-0 sm:w-6 ${
                            completado ? "bg-carbon/40" : "bg-carbon/10"
                          }`}
                        />
                      )}
                    </Fragment>
                  );
                })}
              </div>
            </nav>

            {pasoMostrado === "servicio" && (
              <section className="motion-safe:animate-fade-up">
                <h2
                  ref={tituloPasoRef}
                  tabIndex={-1}
                  className="font-display text-2xl leading-tight tracking-[-0.01em] text-carbon outline-none sm:text-[1.75rem]"
                >
                  Elige tu servicio
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-carbon/60">
                  Precio y duración aproximada. Puedes cambiar de servicio
                  cuando quieras.
                </p>

                {servicios.length === 0 && (
                  <p className="mt-5 rounded-xl border border-dashed border-carbon/20 px-4 py-5 text-sm leading-relaxed text-carbon/60">
                    No hay servicios disponibles por el momento. Vuelve más
                    tarde.
                  </p>
                )}

                <div className="mt-5 space-y-2.5">
                  {servicios.map((s) => {
                    const selected = servicioElegido?.id === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setServicioElegido(s)}
                        className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-200 ease-ui active:scale-[0.99] ${claseFoco} ${
                          selected
                            ? "border-signal bg-signal/[0.06] shadow-[0_18px_40px_-32px_rgba(21,145,234,0.9)]"
                            : "border-carbon/10 bg-canvas hover:border-carbon/25 hover:bg-carbon/[0.02]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="break-words font-display text-xl leading-snug text-carbon">
                              {s.nombre}
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-carbon/60">
                              {s.duracion_minutos} min
                            </span>
                          </div>
                          {s.descripcion && (
                            <p className="mt-1 text-sm leading-relaxed text-carbon/60">
                              {s.descripcion}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-2.5">
                          <span className="font-mono text-base font-medium tabular-nums text-carbon">
                            ${s.precio}
                          </span>
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors duration-200 ease-ui ${
                              selected
                                ? "border-signal bg-signal text-carbon"
                                : "border-carbon/20 text-transparent"
                            }`}
                          >
                            <IconoCheck className="h-2.5 w-2.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setPaso("horario")}
                  disabled={!servicioElegido}
                  className={`mt-6 ${claseBotonPrimario} ${claseFoco}`}
                >
                  Continuar
                  <IconoFlecha />
                </button>
              </section>
            )}

            {pasoMostrado === "horario" && (
              <section className="motion-safe:animate-fade-up">
                <h2
                  ref={tituloPasoRef}
                  tabIndex={-1}
                  className="font-display text-2xl leading-tight tracking-[-0.01em] text-carbon outline-none sm:text-[1.75rem]"
                >
                  Fecha y hora
                </h2>
                <p className="mt-1.5 text-[13px] text-carbon/60">
                  {servicioElegido?.nombre} · ≈ {servicioElegido?.duracion_minutos} min{" "}
                  <button
                    type="button"
                    onClick={() => setPaso("servicio")}
                    className={`rounded text-[13px] font-medium text-carbon underline decoration-signal decoration-2 underline-offset-2 transition-colors hover:text-carbon/70 ${claseFoco}`}
                  >
                    Cambiar
                  </button>
                </p>

                <div className="mt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-carbon/60">
                      Próximos días
                    </p>
                    {fecha && !fechaInvalida && (
                      <p className="text-[13px] font-medium text-carbon">
                        {formatearFechaLarga(fecha)}
                      </p>
                    )}
                  </div>

                  <div
                    role="group"
                    aria-label="Próximos días disponibles"
                    className="no-scrollbar -mx-1 mt-2.5 flex snap-x gap-2 overflow-x-auto px-1 pb-1"
                  >
                    {diasVisibles.map((dia) => {
                      const seleccionado = fecha === dia.fechaTexto;
                      return (
                        <button
                          key={dia.fechaTexto}
                          type="button"
                          disabled={!dia.disponible}
                          aria-pressed={seleccionado}
                          aria-label={dia.ariaLabel}
                          onClick={() => alElegirFecha(dia.fechaTexto)}
                          className={`flex min-h-[5.5rem] w-[4.75rem] shrink-0 snap-start flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-[background-color,border-color,color,transform] duration-150 ease-ui active:scale-[0.97] ${claseFoco} ${
                            seleccionado
                              ? "border-signal bg-signal text-carbon shadow-[0_12px_26px_-16px_rgba(21,145,234,0.9)]"
                              : dia.disponible
                                ? "border-carbon/15 bg-canvas text-carbon hover:border-carbon/35 hover:bg-carbon/[0.03]"
                                : "cursor-not-allowed border-carbon/10 bg-carbon/[0.03] text-carbon/50"
                          }`}
                        >
                          <span
                            className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                              seleccionado ? "text-carbon/75" : ""
                            }`}
                          >
                            {dia.etiqueta}
                          </span>
                          <span className="mt-0.5 font-display text-2xl leading-none">
                            {dia.numero}
                          </span>
                          <span
                            className={`mt-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                              seleccionado ? "text-carbon/75" : ""
                            }`}
                          >
                            {dia.detalle}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {fechaInvalida && (
                    <p
                      role="alert"
                      className="mt-2.5 text-[13px] font-medium text-red-700"
                    >
                      {fechaInvalida}
                    </p>
                  )}

                  <details className="mt-3">
                    <summary
                      className={`inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-[13px] font-medium text-carbon/60 underline-offset-4 transition-colors hover:text-carbon hover:underline [&::-webkit-details-marker]:hidden ${claseFoco}`}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                      Buscar otra fecha
                    </summary>
                    <div className="mt-3 max-w-xs">
                      <label htmlFor="otra-fecha" className="sr-only">
                        Elegir otra fecha
                      </label>
                      <input
                        id="otra-fecha"
                        type="date"
                        value={fecha}
                        min={fechaDeHoy}
                        onChange={(e) => alElegirFecha(e.target.value)}
                        className={claseCampo}
                      />
                    </div>
                  </details>
                </div>

                <div className="mt-5">
                  {error && <AvisoError>{error}</AvisoError>}

                  {cargandoHoras && (
                    <div role="status" aria-live="polite" className="mt-1">
                      <p className="text-[13px] text-carbon/60">
                        Buscando horarios disponibles…
                      </p>
                      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, indice) => (
                          <span
                            key={indice}
                            aria-hidden="true"
                            className="h-11 rounded-xl bg-carbon/[0.06] motion-safe:animate-pulse"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {!cargandoHoras && !fecha && (
                    <p className="text-sm leading-relaxed text-carbon/60">
                      Elige un día para ver los horarios disponibles.
                    </p>
                  )}

                  {!cargandoHoras &&
                    !fechaInvalida &&
                    fecha &&
                    horasDisponibles.length === 0 && (
                      <p className="rounded-xl border border-dashed border-carbon/20 px-4 py-5 text-sm leading-relaxed text-carbon/60">
                        No quedan horarios libres ese día. Prueba con otra
                        fecha.
                      </p>
                    )}

                  {!cargandoHoras &&
                    !fechaInvalida &&
                    horasDisponibles.length > 0 && (
                      <div className="space-y-5">
                        {gruposHoras.map((grupo) => (
                          <div key={grupo.titulo}>
                            <div className="flex items-center gap-2">
                              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-carbon/60">
                                {grupo.titulo}
                              </p>
                              <span className="font-mono text-[11px] tabular-nums text-carbon/45">
                                {grupo.horas.length}{" "}
                                {grupo.horas.length === 1 ? "cupo" : "cupos"}
                              </span>
                            </div>
                            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                              {grupo.horas.map((h) => (
                                <button
                                  key={h}
                                  type="button"
                                  aria-pressed={hora === h}
                                  onClick={() => {
                                    setHora(h);
                                    setError("");
                                  }}
                                  className={`min-h-11 rounded-xl border px-2 py-2.5 font-mono text-sm font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 ease-ui active:scale-[0.97] ${claseFoco} ${
                                    hora === h
                                      ? "border-signal bg-signal text-carbon shadow-[0_12px_26px_-16px_rgba(21,145,234,0.9)]"
                                      : "border-carbon/15 bg-canvas text-carbon hover:border-carbon/35 hover:bg-carbon/[0.03]"
                                  }`}
                                >
                                  {formatearHora12h(h)}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>

                <div className="mt-6 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaso("servicio")}
                    className={`${claseBotonSecundario} ${claseFoco}`}
                  >
                    Atrás
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setPaso("datos");
                    }}
                    disabled={!hora || !!fechaInvalida || cargandoHoras}
                    className={`${claseBotonPrimario} flex-1 ${claseFoco}`}
                  >
                    Continuar
                    <IconoFlecha />
                  </button>
                </div>
              </section>
            )}

            {pasoMostrado === "datos" && (
              <section className="motion-safe:animate-fade-up">
                <h2
                  ref={tituloPasoRef}
                  tabIndex={-1}
                  className="font-display text-2xl leading-tight tracking-[-0.01em] text-carbon outline-none sm:text-[1.75rem]"
                >
                  Tus datos
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-carbon/60">
                  Solo necesitamos tu nombre y WhatsApp para apartar tu cita.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="nombre-reserva" className={claseEtiqueta}>
                      Nombre y apellido{" "}
                      <span aria-hidden="true" className="text-carbon/45">
                        *
                      </span>
                    </label>
                    <input
                      id="nombre-reserva"
                      type="text"
                      autoComplete="name"
                      placeholder="Ej. Juan Pérez"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      onBlur={() =>
                        setTocados((prev) => ({ ...prev, nombre: true }))
                      }
                      aria-invalid={errorNombre ? true : undefined}
                      aria-describedby={
                        errorNombre ? "error-nombre" : undefined
                      }
                      className={`mt-1.5 ${claseCampo} ${
                        errorNombre
                          ? "!border-red-500/60 focus:!border-red-500 focus:!ring-red-500/20"
                          : ""
                      }`}
                    />
                    {errorNombre && (
                      <p
                        id="error-nombre"
                        className="mt-1.5 text-[13px] font-medium text-red-700"
                      >
                        {errorNombre}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="telefono-reserva" className={claseEtiqueta}>
                      WhatsApp{" "}
                      <span aria-hidden="true" className="text-carbon/45">
                        *
                      </span>
                    </label>
                    <input
                      id="telefono-reserva"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      autoComplete="tel"
                      placeholder="10 dígitos"
                      value={telefono}
                      onChange={(e) =>
                        setTelefono(sanearTelefonoInput(e.target.value))
                      }
                      onBlur={() =>
                        setTocados((prev) => ({ ...prev, telefono: true }))
                      }
                      aria-invalid={errorTelefono ? true : undefined}
                      aria-describedby={
                        errorTelefono ? "error-telefono" : undefined
                      }
                      className={`mt-1.5 ${claseCampo} ${
                        errorTelefono
                          ? "!border-red-500/60 focus:!border-red-500 focus:!ring-red-500/20"
                          : ""
                      }`}
                    />
                    {errorTelefono && (
                      <p
                        id="error-telefono"
                        className="mt-1.5 text-[13px] font-medium text-red-700"
                      >
                        {errorTelefono}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="correo-reserva" className={claseEtiqueta}>
                      Correo electrónico{" "}
                      <span className="font-normal text-carbon/50">
                        (opcional)
                      </span>
                    </label>
                    <input
                      id="correo-reserva"
                      type="email"
                      autoComplete="email"
                      placeholder="tucorreo@ejemplo.com"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      onBlur={() =>
                        setTocados((prev) => ({ ...prev, correo: true }))
                      }
                      aria-invalid={errorCorreo ? true : undefined}
                      aria-describedby={
                        errorCorreo ? "error-correo" : undefined
                      }
                      className={`mt-1.5 ${claseCampo} ${
                        errorCorreo
                          ? "!border-red-500/60 focus:!border-red-500 focus:!ring-red-500/20"
                          : ""
                      }`}
                    />
                    {errorCorreo && (
                      <p
                        id="error-correo"
                        className="mt-1.5 text-[13px] font-medium text-red-700"
                      >
                        {errorCorreo}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="notas-reserva" className={claseEtiqueta}>
                      Notas para el barbero{" "}
                      <span className="font-normal text-carbon/50">
                        (opcional)
                      </span>
                    </label>
                    <textarea
                      id="notas-reserva"
                      placeholder="Estilo, referencia o algo que debamos saber."
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                      maxLength={500}
                      rows={3}
                      className={`mt-1.5 resize-none ${claseCampo}`}
                    />
                  </div>

                  {error && <AvisoError>{error}</AvisoError>}

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setPaso("horario")}
                      disabled={enviando}
                      className={`${claseBotonSecundario} ${claseFoco}`}
                    >
                      Atrás
                    </button>
                    <button
                      type="button"
                      onClick={confirmarCita}
                      disabled={enviando}
                      className={`${claseBotonPrimario} flex-1 ${claseFoco}`}
                    >
                      {enviando && (
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin rounded-full border-2 border-carbon/30 border-t-carbon"
                        />
                      )}
                      {enviando ? "Reservando tu cita…" : "Reservar mi cita"}
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>

        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <div className="overflow-hidden rounded-2xl bg-carbon text-canvas">
            <div className="h-1 w-full bg-signal" aria-hidden="true" />
            <div className="p-5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-canvas/55">
                Resumen
              </p>
              <p className="mt-2 font-display text-2xl leading-tight text-canvas">
                Tu cita
              </p>

              <dl className="mt-5 space-y-3.5">
                <div>
                  <dt className="text-[11px] text-canvas/55">Servicio</dt>
                  <dd className="mt-0.5 text-sm font-medium text-canvas">
                    {servicioElegido ? (
                      servicioElegido.nombre
                    ) : (
                      <span className="font-normal text-canvas/45">
                        Por elegir
                      </span>
                    )}
                  </dd>
                  {servicioElegido && (
                    <dd className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-canvas/55">
                      ≈ {servicioElegido.duracion_minutos} min
                    </dd>
                  )}
                </div>
                <div>
                  <dt className="text-[11px] text-canvas/55">Fecha</dt>
                  <dd className="mt-0.5 text-sm font-medium text-canvas">
                    {fecha && !fechaInvalida ? (
                      formatearFechaLarga(fecha)
                    ) : (
                      <span className="font-normal text-canvas/45">
                        Por elegir
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-canvas/55">Hora</dt>
                  <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-canvas">
                    {hora ? (
                      formatearHora12h(hora)
                    ) : (
                      <span className="font-normal text-canvas/45">--:--</span>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-baseline justify-between border-t border-canvas/15 pt-4">
                <span className="text-[11px] text-canvas/55">Total</span>
                <span className="font-mono text-xl font-medium tabular-nums text-signal">
                  {servicioElegido ? `$${servicioElegido.precio}` : "—"}
                </span>
              </div>
            </div>
          </div>

          {(direccion || telefonoEnlace) && (
            <div className="mt-4 rounded-2xl border border-carbon/10 p-5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-carbon/60">
                ¿Dudas?
              </p>
              {direccion && (
                <p className="mt-2 text-sm leading-relaxed text-carbon/60">
                  {direccion}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-medium">
                {telefonoEnlace && (
                  <a
                    href={telefonoEnlace}
                    className={`inline-flex min-h-9 items-center font-mono tabular-nums text-carbon underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-carbon/70 ${claseFoco}`}
                  >
                    {telefonoNegocio}
                  </a>
                )}
                {whatsappEnlace && (
                  <a
                    href={whatsappEnlace}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-9 items-center text-carbon/70 transition-colors hover:text-carbon ${claseFoco}`}
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-carbon/10 bg-canvas/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-16px_40px_-28px_rgba(17,17,17,0.35)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-carbon/60">
              Paso {pasoActual} de 3 · {TITULOS_PASO[pasoActual]}
            </p>
            <p className="mt-0.5 truncate text-[13px] font-medium text-carbon">
              {servicioElegido
                ? servicioElegido.nombre
                : "Elige tu servicio"}
              {fecha && !fechaInvalida
                ? ` · ${format(new Date(`${fecha}T12:00:00`), "d MMM", {
                    locale: es,
                  })}`
                : ""}
              {hora ? ` · ${formatearHora12h(hora)}` : ""}
            </p>
          </div>
          {servicioElegido && (
            <span className="shrink-0 font-mono text-base font-medium tabular-nums text-carbon">
              ${servicioElegido.precio}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
