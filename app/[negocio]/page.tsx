import type { Metadata } from "next";
import PaginaInicio from "@/components/PaginaInicio";
import { obtenerNegocioConHorarios } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { negocio: string };
}): Promise<Metadata> {
  const negocio = await obtenerNegocioConHorarios(params.negocio);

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

export default function PaginaNegocio({
  params,
}: {
  params: { negocio: string };
}) {
  return <PaginaInicio slug={params.negocio} />;
}
