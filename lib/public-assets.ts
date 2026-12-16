import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const DIRECTORIO_PUBLICO = path.join(process.cwd(), "public");
const EXTENSIONES_IMAGEN = /\.(avif|jpe?g|png|webp)$/i;

function resolverRutaPublica(rutaPublica: string): string | null {
  const limpia = rutaPublica.trim().replace(/^\/+/, "");
  if (!limpia) return null;

  const ruta = path.resolve(DIRECTORIO_PUBLICO, limpia);
  if (
    ruta !== DIRECTORIO_PUBLICO &&
    !ruta.startsWith(`${DIRECTORIO_PUBLICO}${path.sep}`)
  ) {
    return null;
  }
  return ruta;
}

export async function existeArchivoPublico(
  rutaPublica: string,
): Promise<boolean> {
  const ruta = resolverRutaPublica(rutaPublica);
  if (!ruta) return false;

  try {
    const info = await stat(ruta);
    return info.isFile();
  } catch {
    return false;
  }
}

export async function listarImagenesPublicas(
  carpeta: string,
): Promise<string[]> {
  const carpetaLimpia = carpeta.trim().replace(/^\/+|\/+$/g, "");
  if (!carpetaLimpia) return [];

  const ruta = resolverRutaPublica(carpetaLimpia);
  if (!ruta) return [];

  try {
    const entradas = await readdir(ruta, { withFileTypes: true });
    return entradas
      .filter(
        (entrada) =>
          entrada.isFile() && EXTENSIONES_IMAGEN.test(entrada.name),
      )
      .map((entrada) => entrada.name)
      .sort((a, b) =>
        a.localeCompare(b, "es", { numeric: true, sensitivity: "base" }),
      )
      .map(
        (nombre) => `/${carpetaLimpia}/${encodeURIComponent(nombre)}`,
      );
  } catch {
    return [];
  }
}
