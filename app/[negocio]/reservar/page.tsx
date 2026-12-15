import type { Metadata, Viewport } from "next";
import PaginaReserva from "@/components/PaginaReserva";
import { obtenerNegocioConHorarios } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  interactiveWidget: "resizes-content",
};

export async function generateMetadata({
  params,
}: {
  params: { negocio: string };
}): Promise<Metadata> {
  const negocio = await obtenerNegocioConHorarios(params.negocio);

  if (!negocio) return {};

  return {
    title: `${negocio.nombre} — Reserva tu cita`,
    description: negocio.direccion
      ? `Reserva tu cita en ${negocio.nombre}, ${negocio.direccion}.`
      : `Reserva tu cita en ${negocio.nombre}.`,
  };
}

export default function PaginaReservaPublica({
  params,
}: {
  params: { negocio: string };
}) {
  return <PaginaReserva slug={params.negocio} />;
}
