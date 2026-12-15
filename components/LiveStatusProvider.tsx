"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  calcularEstadoApertura,
  calcularProximoCupo,
  fechaLocal,
  sumarDias,
} from "@/lib/disponibilidad";
import type {
  BloqueoDia,
  CitaDisponible,
  Cupo,
  DiaHorario,
  EstadoApertura,
} from "@/lib/disponibilidad";
import { crearClienteSupabase } from "@/lib/supabase/client";

type EstadoEnVivo = {
  montado: boolean;
  cargando: boolean;
  error: boolean;
  estado: EstadoApertura | null;
  proximoCupo: Cupo | null;
};

const EstadoEnVivoContext = createContext<EstadoEnVivo | null>(null);

export function useEstadoEnVivo() {
  const contexto = useContext(EstadoEnVivoContext);

  if (!contexto) {
    throw new Error("useEstadoEnVivo debe usarse dentro de LiveStatusProvider");
  }

  return contexto;
}

export default function LiveStatusProvider({
  negocioId,
  dias,
  children,
}: {
  negocioId: string;
  dias: DiaHorario[];
  children: ReactNode;
}) {
  const supabase = useMemo(() => crearClienteSupabase(), []);
  const [ahora, setAhora] = useState<Date | null>(null);
  const [citas, setCitas] = useState<CitaDisponible[]>([]);
  const [bloqueos, setBloqueos] = useState<BloqueoDia[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const haCargado = useRef(false);

  useEffect(() => {
    setAhora(new Date());
  }, []);

  useEffect(() => {
    let activo = true;
    let ultimaCarga = 0;

    async function cargar() {
      const momento = new Date();
      const desde = fechaLocal(momento);
      const hasta = fechaLocal(sumarDias(momento, 7));

      const [respuestaCitas, respuestaBloqueos] = await Promise.all([
        supabase
          .from("citas")
          .select("fecha, hora, estado")
          .eq("negocio_id", negocioId)
          .gte("fecha", desde)
          .lte("fecha", hasta)
          .neq("estado", "cancelada"),
        supabase
          .from("bloqueos")
          .select("fecha")
          .eq("negocio_id", negocioId)
          .gte("fecha", desde)
          .lte("fecha", hasta),
      ]);

      if (!activo) return;

      if (respuestaCitas.error || respuestaBloqueos.error) {
        if (!haCargado.current) setError(true);
        setCargando(false);
        ultimaCarga = Date.now();
        return;
      }

      haCargado.current = true;
      setError(false);
      setCitas((respuestaCitas.data as CitaDisponible[] | null) ?? []);
      setBloqueos((respuestaBloqueos.data as BloqueoDia[] | null) ?? []);
      setCargando(false);
      ultimaCarga = Date.now();
    }

    cargar();

    const intervalo = window.setInterval(() => {
      setAhora(new Date());

      if (
        document.visibilityState === "visible" &&
        Date.now() - ultimaCarga > 180_000
      ) {
        cargar();
      }
    }, 60_000);

    function alCambiarVisibilidad() {
      if (document.visibilityState === "visible") {
        setAhora(new Date());
        cargar();
      }
    }

    document.addEventListener("visibilitychange", alCambiarVisibilidad);

    return () => {
      activo = false;
      window.clearInterval(intervalo);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    };
  }, [negocioId, supabase]);

  const valor = useMemo<EstadoEnVivo>(() => {
    if (!ahora) {
      return {
        montado: false,
        cargando: true,
        error: false,
        estado: null,
        proximoCupo: null,
      };
    }

    return {
      montado: true,
      cargando,
      error,
      estado: calcularEstadoApertura(dias, ahora),
      proximoCupo: error
        ? null
        : calcularProximoCupo({ dias, citas, bloqueos, ahora }),
    };
  }, [ahora, cargando, citas, bloqueos, dias, error]);

  return (
    <EstadoEnVivoContext.Provider value={valor}>
      {children}
    </EstadoEnVivoContext.Provider>
  );
}
