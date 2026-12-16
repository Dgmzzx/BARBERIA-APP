import type { Metadata, Viewport } from "next";
import PaginaInicio from "@/components/PaginaInicio";
import { configuracionNegocio } from "@/lib/configuracion-negocio";
import { obtenerNegocioConHorarios } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  interactiveWidget: "resizes-content",
};

const SLUG = "barberiawady";

export async function generateMetadata(): Promise<Metadata> {
  const negocio = await obtenerNegocioConHorarios(SLUG);

  if (!negocio) return {};

  const direccion = configuracionNegocio.direccion.trim();

  return {
    title: negocio.nombre,
    description:
      negocio.descripcion?.trim() ||
      (direccion
        ? `${negocio.nombre}, ${direccion}. Reserva tu cita en línea.`
        : `Conoce ${negocio.nombre} y reserva tu cita en línea.`),
  };
}

export default function PaginaRaiz() {
  return <PaginaInicio slug={SLUG} />;
}
