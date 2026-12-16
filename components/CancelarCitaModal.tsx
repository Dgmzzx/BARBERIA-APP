"use client";

import { useState, useEffect } from "react";
import { useBloqueoScroll } from "@/lib/hooks/useBloqueoScroll";

const MOTIVOS = [
  "Cliente canceló",
  "No asistió",
  "Problema interno",
  "Otro",
] as const;

export default function CancelarCitaModal({
  onConfirm,
  onClose,
}: {
  onConfirm: (motivo: string) => void;
  onClose: () => void;
}) {
  const [motivoSeleccionado, setMotivoSeleccionado] = useState<string>("");
  const [otroTexto, setOtroTexto] = useState("");

  useBloqueoScroll();

  const motivoValido =
    motivoSeleccionado &&
    (motivoSeleccionado !== "Otro" || otroTexto.trim().length > 0);

  useEffect(() => {
    function alPresionarTecla(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", alPresionarTecla);
    return () => document.removeEventListener("keydown", alPresionarTecla);
  }, [onClose]);

  function handleConfirmar() {
    if (!motivoValido) return;
    const motivo =
      motivoSeleccionado === "Otro" ? otroTexto.trim() : motivoSeleccionado;
    onConfirm(motivo);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancelar-titulo"
    >
      <div className="fixed inset-0 bg-carbon/40" onClick={onClose} aria-hidden="true" />
      <div className="relative flex max-h-[85dvh] w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-carbon/10 bg-canvas shadow-[0_32px_80px_-32px_rgba(17,17,17,0.35)] motion-safe:animate-fade-up">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-carbon/10 px-5 py-4">
          <h2
            id="cancelar-titulo"
            className="font-display text-lg text-carbon"
          >
            Cancelar cita
          </h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="touch-target -mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-carbon/55 transition-colors hover:bg-carbon/[0.05] hover:text-carbon active:bg-carbon/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/30"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div className="space-y-4 overflow-y-auto overscroll-contain px-5 py-5">
          <p className="text-sm text-carbon/60">
            Selecciona el motivo de cancelación:
          </p>

          <div className="space-y-2">
            {MOTIVOS.map((motivo) => (
              <label
                key={motivo}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                  motivoSeleccionado === motivo
                    ? "border-red-500/50 bg-red-500/[0.06]"
                    : "border-carbon/15 hover:border-carbon/30 hover:bg-carbon/[0.02]"
                }`}
              >
                <input
                  type="radio"
                  name="motivo"
                  value={motivo}
                  checked={motivoSeleccionado === motivo}
                  onChange={() => setMotivoSeleccionado(motivo)}
                  className="accent-red-600"
                />
                <span className="text-sm text-carbon/90">{motivo}</span>
              </label>
            ))}
          </div>

          {motivoSeleccionado === "Otro" && (
            <textarea
              placeholder="Describe el motivo…"
              value={otroTexto}
              onChange={(e) => setOtroTexto(e.target.value)}
              maxLength={300}
              rows={3}
              className="w-full resize-none rounded-xl border border-carbon/15 bg-canvas px-4 py-3 text-sm text-carbon caret-signal outline-none transition-[border-color,box-shadow,background-color] duration-200 ease-ui placeholder:text-carbon/60 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
            />
          )}
        </div>

        <div className="flex shrink-0 gap-2 border-t border-carbon/10 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-carbon/15 px-4 py-3 text-sm text-carbon/75 transition-colors hover:border-carbon/30 hover:bg-carbon/[0.03] hover:text-carbon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/30"
          >
            Volver
          </button>
          <button
            type="button"
            onClick={handleConfirmar}
            disabled={!motivoValido}
            className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-[transform,box-shadow,opacity] duration-150 ease-ui hover:bg-red-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Cancelar cita
          </button>
        </div>
      </div>
    </div>
  );
}
