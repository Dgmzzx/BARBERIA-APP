import { format } from "date-fns";
import { es } from "date-fns/locale";
import { formatearHora12h } from "@/lib/helpers";
import type { Cita, Horario, NegocioConHorarios } from "@/lib/types";

export type RangoHorario = {
  apertura: string;
  cierre: string;
};

export type DiaHorario = {
  dia: number;
  label: string;
  rangos: RangoHorario[];
};

export type Cupo = {
  fecha: string;
  hora: string;
  etiqueta: string;
};

export type EstadoApertura = {
  abierto: boolean;
  etiqueta: string;
  detalle: string;
};

export type BloqueoDia = {
  fecha: string;
};

export type CitaDisponible = Pick<Cita, "fecha" | "hora" | "estado">;

const DIAS = [
  { n: 1, label: "Lunes" },
  { n: 2, label: "Martes" },
  { n: 3, label: "Miércoles" },
  { n: 4, label: "Jueves" },
  { n: 5, label: "Viernes" },
  { n: 6, label: "Sábado" },
  { n: 7, label: "Domingo" },
];

export function construirDias(
  negocio: NegocioConHorarios,
  horarios: Horario[],
): DiaHorario[] {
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
  const rangos: RangoHorario[] = [];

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

export function generarHoras(rangos: RangoHorario[]): string[] {
  const horas: string[] = [];

  for (const { apertura, cierre } of rangos) {
    let [h, m] = apertura.split(":").map(Number);
    const [hFin, mFin] = cierre.split(":").map(Number);

    while (h < hFin || (h === hFin && m < mFin)) {
      horas.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
      m += 30;
      if (m >= 60) {
        m = 0;
        h += 1;
      }
    }
  }

  return horas;
}

export function fechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

export function diaLocal(fecha: Date): number {
  const dia = fecha.getDay();
  return dia === 0 ? 7 : dia;
}

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate() + dias,
    12,
    0,
    0,
    0,
  );
}

export function etiquetaDia(fecha: Date, offset: number): string {
  if (offset === 0) return "Hoy";
  if (offset === 1) return "Mañana";
  const texto = format(fecha, "EEEE", { locale: es });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function minutosDeHora(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

function minutosDelDia(fecha: Date): number {
  return fecha.getHours() * 60 + fecha.getMinutes();
}

function rangosOrdenados(fila: DiaHorario | undefined): RangoHorario[] {
  return fila
    ? [...fila.rangos].sort(
        (a, b) => minutosDeHora(a.apertura) - minutosDeHora(b.apertura),
      )
    : [];
}

export function calcularEstadoApertura(
  dias: DiaHorario[],
  ahora: Date,
): EstadoApertura {
  if (dias.length === 0) {
    return {
      abierto: false,
      etiqueta: "Cerrado",
      detalle: "Sin horario configurado",
    };
  }

  const hoy = dias.find((fila) => fila.dia === diaLocal(ahora));
  const minutos = minutosDelDia(ahora);
  const rangosHoy = rangosOrdenados(hoy);

  for (const rango of rangosHoy) {
    const apertura = minutosDeHora(rango.apertura);
    const cierre = minutosDeHora(rango.cierre);

    if (minutos >= apertura && minutos < cierre) {
      return {
        abierto: true,
        etiqueta: "Abierto ahora",
        detalle: `Cierra a las ${formatearHora12h(rango.cierre.slice(0, 5))}`,
      };
    }
  }

  const siguienteHoy = rangosHoy.find(
    (rango) => minutosDeHora(rango.apertura) > minutos,
  );

  if (siguienteHoy) {
    return {
      abierto: false,
      etiqueta: "Cerrado ahora",
      detalle: `Abre hoy a las ${formatearHora12h(siguienteHoy.apertura.slice(0, 5))}`,
    };
  }

  for (let i = 1; i <= 7; i += 1) {
    const fecha = sumarDias(ahora, i);
    const fila = dias.find((dia) => dia.dia === diaLocal(fecha));
    const rangos = rangosOrdenados(fila);

    if (rangos.length > 0) {
      return {
        abierto: false,
        etiqueta: "Cerrado ahora",
        detalle: `Abre ${etiquetaDia(fecha, i).toLowerCase()} a las ${formatearHora12h(
          rangos[0].apertura.slice(0, 5),
        )}`,
      };
    }
  }

  return {
    abierto: false,
    etiqueta: "Cerrado",
    detalle: "Sin próximas aperturas",
  };
}

export function calcularProximoCupo({
  dias,
  citas,
  bloqueos,
  ahora,
  limiteDias = 7,
}: {
  dias: DiaHorario[];
  citas: CitaDisponible[];
  bloqueos: BloqueoDia[];
  ahora: Date;
  limiteDias?: number;
}): Cupo | null {
  if (dias.length === 0) return null;

  const ocupadas = new Set(
    citas
      .filter((cita) => cita.estado !== "cancelada")
      .map((cita) => `${cita.fecha}|${cita.hora.slice(0, 5)}`),
  );
  const bloqueadas = new Set(bloqueos.map((bloqueo) => bloqueo.fecha));
  const minutos = minutosDelDia(ahora);

  for (let i = 0; i < limiteDias; i += 1) {
    const fecha = sumarDias(ahora, i);
    const fechaTexto = fechaLocal(fecha);

    if (bloqueadas.has(fechaTexto)) continue;

    const fila = dias.find((dia) => dia.dia === diaLocal(fecha));
    if (!fila) continue;

    for (const hora of generarHoras(rangosOrdenados(fila))) {
      if (i === 0 && minutosDeHora(hora) <= minutos) continue;
      if (ocupadas.has(`${fechaTexto}|${hora}`)) continue;

      return {
        fecha: fechaTexto,
        hora,
        etiqueta: `${etiquetaDia(fecha, i)} · ${formatearHora12h(hora)}`,
      };
    }
  }

  return null;
}
