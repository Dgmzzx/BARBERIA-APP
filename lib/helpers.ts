import { format } from "date-fns";
import { es } from "date-fns/locale";

export function formatearFechaLarga(fecha: string): string {
  const texto = format(
    new Date(`${fecha}T12:00:00`),
    "EEEE d 'de' MMMM",
    { locale: es },
  );
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatearHora12h(hora: string): string {
  const [hStr, m] = hora.split(":");
  const h = parseInt(hStr, 10);
  const periodo = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m} ${periodo}`;
}

export function descomponerHora(h24: string): { h12: number; min: string; periodo: "AM" | "PM" } {
  const [hStr, m] = h24.split(":");
  const h = parseInt(hStr, 10);
  const periodo = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return { h12, min: m, periodo: periodo as "AM" | "PM" };
}

export function parsearHora12h(texto: string): string | null {
  const limpio = texto.trim().toUpperCase();
  const match = limpio.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (!match) return null;

  let h = parseInt(match[1], 10);
  const min = match[2];
  const periodo = match[3] as "AM" | "PM";

  if (h < 1 || h > 12) return null;
  if (periodo === "PM" && h !== 12) h += 12;
  if (periodo === "AM" && h === 12) h = 0;

  return `${String(h).padStart(2, "0")}:${min}`;
}

import type { Horario } from "./types";

export function obtenerRangosDelDia(
  horarios: Horario[],
  diaSemana: number,
): { apertura: string; cierre: string }[] {
  return horarios
    .filter((h) => h.dia_semana === diaSemana)
    .sort((a, b) => a.orden - b.orden)
    .map((h) => ({ apertura: h.apertura, cierre: h.cierre }));
}

export function componerHora(h12: number, min: string, periodo: "AM" | "PM"): string {
  let h24 = h12;
  if (periodo === "PM" && h12 !== 12) h24 = h12 + 12;
  if (periodo === "AM" && h12 === 12) h24 = 0;
  return `${String(h24).padStart(2, "0")}:${min}`;
}

export function normalizarTelefono(telefono: string): string {
  return telefono.replace(/[\s\-\(\)\+]/g, "");
}

export function sanearTelefonoInput(valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  const sinLada = digitos.length === 11 && digitos.startsWith("1")
    ? digitos.slice(1)
    : digitos;
  return sinLada.slice(0, 10);
}

export function telefonoInternacional(telefono: string): string {
  const normalizado = normalizarTelefono(telefono);
  return normalizado.length === 10 ? `1${normalizado}` : normalizado;
}

export type TipoMensajeCita = "confirmada" | "reprogramada" | "cancelada";

export function mensajeWhatsApp(
  tipo: TipoMensajeCita,
  datos: {
    nombre: string;
    negocio: string;
    servicio: string | null;
    fecha: string;
    hora: string;
  },
): string {
  const servicio = datos.servicio ? ` de ${datos.servicio}` : "";
  const fechaLarga = formatearFechaLarga(datos.fecha);
  const fecha = fechaLarga.charAt(0).toLowerCase() + fechaLarga.slice(1);
  const hora = formatearHora12h(datos.hora);
  const saludo = `¡Hola ${datos.nombre}! Te escribimos de ${datos.negocio}.`;

  switch (tipo) {
    case "confirmada":
      return `${saludo} Tu cita${servicio} fue confirmada para el ${fecha} a las ${hora}. ¡Te esperamos!`;
    case "reprogramada":
      return `${saludo} Tu cita${servicio} fue reprogramada para el ${fecha} a las ${hora}.`;
    case "cancelada":
      return `${saludo} Lamentamos informarte que tu cita${servicio} del ${fecha} a las ${hora} fue cancelada.`;
  }
}

export function urlWhatsApp(telefono: string, mensaje: string): string {
  return `https://wa.me/${telefonoInternacional(telefono)}?text=${encodeURIComponent(mensaje)}`;
}

export function formatearPrecioRD(precio: number | string): string {
  const valor = typeof precio === "string" ? Number(precio) : precio;
  if (!Number.isFinite(valor)) return "—";

  const monto = new Intl.NumberFormat("es-DO", {
    minimumFractionDigits: Number.isInteger(valor) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(valor);

  return `RD$ ${monto}`;
}

export function normalizarUrlExterna(url: string): string | null {
  const valor = url.trim();
  if (!valor) return null;

  const candidato = /^https?:\/\//i.test(valor)
    ? valor
    : `https://${valor}`;

  try {
    const parsed = new URL(candidato);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function validarTelefono(telefono: string): boolean {
  const normalizado = normalizarTelefono(telefono);
  return /^\d{10}$/.test(normalizado);
}

export function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function badgeColor(estado: string): string {
  switch (estado) {
    case "pendiente":
      return "border-signal/45 bg-signal/10 text-carbon";
    case "confirmada":
      return "border-carbon/20 bg-canvas text-carbon";
    case "en_proceso":
      return "border-carbon bg-carbon text-canvas";
    case "completada":
      return "border-carbon/15 bg-carbon/[0.03] text-carbon/65";
    case "cancelada":
      return "border-red-500/30 bg-red-500/[0.07] text-red-700";
    case "no_asistio":
      return "border-carbon/15 bg-carbon/[0.03] text-carbon/65";
    default:
      return "border-carbon/15 bg-canvas text-carbon/65";
  }
}

export function etiquetaEstado(estado: string): string {
  const etiquetas: Record<string, string> = {
    pendiente: "Pendiente",
    confirmada: "Confirmada",
    en_proceso: "En proceso",
    completada: "Completada",
    cancelada: "Cancelada",
    no_asistio: "No asistió",
  };
  return etiquetas[estado] ?? estado;
}
