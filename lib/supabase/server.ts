import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import type { NegocioConHorarios, Servicio } from "@/lib/types";

// Cliente de Supabase para usar en Server Components / rutas del servidor
export function crearClienteSupabaseServidor() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
}

// Cachea la consulta del negocio por slug dentro del mismo request.
// Así layout y página comparten la misma llamada en vez de hacer dos viajes.
export const obtenerNegocio = cache(async (slug: string) => {
  const supabase = crearClienteSupabaseServidor();
  const { data } = await supabase
    .from("negocios")
    .select("*, horarios(*)")
    .eq("slug", slug)
    .single();
  return data;
});

// Consulta pública: solo negocios activos. Se usa en la portada y en la reserva.
export const obtenerNegocioConHorarios = cache(
  async (slug: string): Promise<NegocioConHorarios | null> => {
    const supabase = crearClienteSupabaseServidor();
    const { data } = await supabase
      .from("negocios")
      .select("*, horarios(*)")
      .eq("slug", slug)
      .eq("activo", true)
      .single();

    return (data as NegocioConHorarios | null) ?? null;
  },
);

export const obtenerServiciosActivos = cache(
  async (negocioId: string): Promise<Servicio[]> => {
    const supabase = crearClienteSupabaseServidor();
    const { data } = await supabase
      .from("servicios")
      .select("*")
      .eq("negocio_id", negocioId)
      .eq("activo", true)
      .order("precio");

    return (data as Servicio[] | null) ?? [];
  },
);
