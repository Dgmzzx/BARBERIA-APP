import type { Metadata, Viewport } from "next";
import PaginaInicio from "@/components/PaginaInicio";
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

  return {
    title: negocio.nombre,
    description:
      negocio.descripcion?.trim() ||
      (negocio.direccion
        ? `${negocio.nombre}, ${negocio.direccion}. Reserva tu cita en línea.`
        : `Conoce ${negocio.nombre} y reserva tu cita en línea.`),
  };
}

export default function PaginaRaiz() {
  return <PaginaInicio slug={SLUG} />;
}
