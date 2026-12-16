"use client";

import { useState } from "react";
import type { Servicio } from "@/lib/types";
import SwitchEstado from "./SwitchEstado";

const claseCampo =
  "w-full rounded-xl border border-carbon/15 bg-canvas px-4 py-3 text-sm text-carbon caret-signal outline-none transition-[border-color,box-shadow,background-color] duration-200 ease-ui placeholder:text-carbon/60 focus:border-signal focus:ring-2 focus:ring-signal/25";

const claseEtiqueta =
  "block text-[11px] font-medium uppercase tracking-[0.14em] text-carbon/60";

const claseBotonPrimario =
  "rounded-xl bg-signal px-4 py-2.5 text-sm font-semibold text-carbon transition-[transform,box-shadow,opacity] duration-150 ease-ui hover:shadow-[0_12px_26px_-16px_rgba(21,145,234,0.9)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";

const claseBotonSecundario =
  "rounded-xl border border-carbon/15 px-4 py-2.5 text-sm text-carbon/75 transition-colors hover:border-carbon/30 hover:bg-carbon/[0.03] hover:text-carbon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/30";

export default function ServiciosList({
  serviciosIniciales,
  negocioId,
}: {
  serviciosIniciales: Servicio[];
  negocioId: string;
}) {
  const [servicios, setServicios] = useState(serviciosIniciales);
  const [mostrandoForm, setMostrandoForm] = useState(false);
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [duracion, setDuracion] = useState("30");
  const [descripcion, setDescripcion] = useState("");
  const [creando, setCreando] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [edicion, setEdicion] = useState({
    nombre: "",
    precio: "",
    duracion: "30",
    descripcion: "",
  });

  async function toggleActivo(id: string, activo: boolean) {
    const res = await fetch("/api/servicios", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, activo: !activo }),
    });

    if (!res.ok) {
      alert("No se pudo actualizar el servicio.");
      return;
    }
    setServicios((prev) =>
      prev.map((s) => (s.id === id ? { ...s, activo: !s.activo } : s))
    );
  }

  async function crearServicio() {
    if (!nombre.trim() || !precio) return;

    setCreando(true);
    const res = await fetch("/api/servicios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        negocio_id: negocioId,
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        precio: parseFloat(precio),
        duracion_minutos: parseInt(duracion, 10),
      }),
    });

    setCreando(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "No se pudo crear el servicio.");
      return;
    }

    const nuevo = await res.json();
    setServicios((prev) => [...prev, nuevo]);
    setNombre("");
    setPrecio("");
    setDuracion("30");
    setDescripcion("");
    setMostrandoForm(false);
  }

  async function guardarEdicion(id: string) {
    if (!edicion.nombre.trim() || !edicion.precio) return;

    setCreando(true);
    const res = await fetch("/api/servicios", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        nombre: edicion.nombre.trim(),
        precio: parseFloat(edicion.precio),
        duracion_minutos: parseInt(edicion.duracion, 10),
        descripcion: edicion.descripcion.trim() || null,
      }),
    });

    setCreando(false);

    if (!res.ok) {
      alert("No se pudo guardar el servicio.");
      return;
    }

    setServicios((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              nombre: edicion.nombre.trim(),
              precio: parseFloat(edicion.precio),
              duracion_minutos: parseInt(edicion.duracion, 10),
              descripcion: edicion.descripcion.trim() || null,
            }
          : s
      )
    );
    setEditandoId(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-carbon/60">
          {servicios.length === 1 ? "1 servicio" : `${servicios.length} servicios`}
        </p>
        <button
          onClick={() => {
            setMostrandoForm(!mostrandoForm);
            setNombre("");
            setPrecio("");
            setDuracion("30");
            setDescripcion("");
          }}
          className={claseBotonPrimario}
        >
          Agregar servicio
        </button>
      </div>

      {mostrandoForm && (
        <div className="space-y-3 rounded-2xl border border-carbon/10 bg-canvas p-4 sm:p-5">
          <div>
            <label htmlFor="servicio-nombre" className={claseEtiqueta}>
              Nombre
            </label>
            <input
              id="servicio-nombre"
              type="text"
              placeholder="Ej: Corte clásico"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={`mt-2 ${claseCampo}`}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="servicio-precio" className={claseEtiqueta}>
                Precio $
              </label>
              <input
                id="servicio-precio"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className={`mt-2 ${claseCampo}`}
              />
            </div>
            <div>
              <label htmlFor="servicio-duracion" className={claseEtiqueta}>
                Duración (min)
              </label>
              <input
                id="servicio-duracion"
                type="number"
                min="5"
                step="5"
                value={duracion}
                onChange={(e) => setDuracion(e.target.value)}
                className={`mt-2 ${claseCampo}`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="servicio-descripcion" className={claseEtiqueta}>
              Descripción (opcional)
            </label>
            <textarea
              id="servicio-descripcion"
              placeholder="Ej: Corte a tijera o máquina, acabado y peinado a tu estilo."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              maxLength={300}
              rows={2}
              className={`mt-2 resize-none ${claseCampo}`}
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={() => setMostrandoForm(false)}
              className={claseBotonSecundario}
            >
              Cancelar
            </button>
            <button
              onClick={crearServicio}
              disabled={!nombre.trim() || !precio || creando}
              className={claseBotonPrimario}
            >
              {creando ? "Guardando…" : "Guardar servicio"}
            </button>
          </div>
        </div>
      )}

      {servicios.length === 0 && !mostrandoForm ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-carbon/20 bg-canvas px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-carbon/15 bg-carbon/[0.02] text-signal">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="6" cy="6" r="3" />
              <path d="M8.12 8.12 12 12" />
              <path d="M20 4 8.12 15.88" />
              <circle cx="6" cy="18" r="3" />
              <path d="M14.8 14.8 20 20" />
            </svg>
          </span>
          <p className="mt-4 font-display text-lg text-carbon">
            Aún no hay servicios
          </p>
          <p className="mt-1 max-w-xs text-sm leading-relaxed text-carbon/60">
            Agrega tu primer servicio para que tus clientes puedan reservarlo.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {servicios.map((s) => (
            <div
              key={s.id}
              className={`rounded-2xl border bg-canvas p-4 transition-colors ${
                editandoId === s.id ? "border-signal/50" : "border-carbon/10 hover:border-carbon/20"
              }`}
            >
              {editandoId === s.id ? (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-carbon">
                    Editar servicio
                  </p>
                  <div>
                    <label htmlFor={`editar-nombre-${s.id}`} className={claseEtiqueta}>
                      Nombre
                    </label>
                    <input
                      id={`editar-nombre-${s.id}`}
                      type="text"
                      placeholder="Nombre del servicio"
                      value={edicion.nombre}
                      onChange={(e) =>
                        setEdicion({ ...edicion, nombre: e.target.value })
                      }
                      className={`mt-2 ${claseCampo}`}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor={`editar-precio-${s.id}`} className={claseEtiqueta}>
                        Precio $
                      </label>
                      <input
                        id={`editar-precio-${s.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0"
                        value={edicion.precio}
                        onChange={(e) =>
                          setEdicion({ ...edicion, precio: e.target.value })
                        }
                        className={`mt-2 ${claseCampo}`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`editar-duracion-${s.id}`} className={claseEtiqueta}>
                        Duración (min)
                      </label>
                      <input
                        id={`editar-duracion-${s.id}`}
                        type="number"
                        min="5"
                        step="5"
                        value={edicion.duracion}
                        onChange={(e) =>
                          setEdicion({ ...edicion, duracion: e.target.value })
                        }
                        className={`mt-2 ${claseCampo}`}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor={`editar-descripcion-${s.id}`} className={claseEtiqueta}>
                      Descripción (opcional)
                    </label>
                    <textarea
                      id={`editar-descripcion-${s.id}`}
                      value={edicion.descripcion}
                      onChange={(e) =>
                        setEdicion({ ...edicion, descripcion: e.target.value })
                      }
                      maxLength={300}
                      rows={2}
                      placeholder="Sin descripción"
                      className={`mt-2 resize-none ${claseCampo}`}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      onClick={() => setEditandoId(null)}
                      className={claseBotonSecundario}
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => guardarEdicion(s.id)}
                      disabled={
                        !edicion.nombre.trim() || !edicion.precio || creando
                      }
                      className={claseBotonPrimario}
                    >
                      {creando ? "Guardando…" : "Guardar cambios"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className={`break-words text-sm font-medium ${
                        s.activo ? "text-carbon" : "text-carbon/60"
                      }`}
                    >
                      {s.nombre}
                    </p>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-carbon/60">
                      ${s.precio} · {s.duracion_minutos} min
                    </p>
                    {s.descripcion && (
                      <p className="mt-1.5 break-words text-[13px] leading-relaxed text-carbon/60">
                        {s.descripcion}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      onClick={() => {
                        setEditandoId(s.id);
                        setEdicion({
                          nombre: s.nombre,
                          precio: String(s.precio),
                          duracion: String(s.duracion_minutos),
                          descripcion: s.descripcion ?? "",
                        });
                      }}
                      className="touch-target flex h-9 w-9 items-center justify-center rounded-lg border border-carbon/15 text-carbon/60 transition-colors hover:border-carbon/30 hover:bg-carbon/[0.03] hover:text-carbon active:bg-carbon/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/30"
                      aria-label={`Editar servicio ${s.nombre}`}
                      title="Editar servicio"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                      </svg>
                    </button>
                    <SwitchEstado
                      activo={s.activo}
                      onToggle={() => toggleActivo(s.id, s.activo)}
                      etiqueta={`${s.nombre}: ${s.activo ? "activo" : "inactivo"}`}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
