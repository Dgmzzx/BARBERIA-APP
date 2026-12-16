"use client";

import { useEffect, useState } from "react";

type EnlaceSeccion = {
  href: string;
  label: string;
};

export default function NavSecciones({
  enlaces,
}: {
  enlaces: EnlaceSeccion[];
}) {
  const [activo, setActivo] = useState("");

  useEffect(() => {
    const ids = enlaces.map((enlace) => enlace.href.slice(1));
    let raf = 0;

    function actualizar() {
      raf = 0;
      const offset = 120;
      let actual = "";

      for (const id of ids) {
        const elemento = document.getElementById(id);
        if (!elemento) continue;
        if (elemento.getBoundingClientRect().top - offset <= 0) {
          actual = `#${id}`;
        }
      }

      setActivo(actual);
    }

    function alHacerScroll() {
      if (raf) return;
      raf = window.requestAnimationFrame(actualizar);
    }

    actualizar();
    window.addEventListener("scroll", alHacerScroll, { passive: true });
    window.addEventListener("resize", alHacerScroll);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", alHacerScroll);
      window.removeEventListener("resize", alHacerScroll);
    };
  }, [enlaces]);

  return (
    <nav
      aria-label="Secciones de la página"
      className="hidden items-center gap-4 md:flex lg:gap-6"
    >
      {enlaces.map((enlace) => {
        const esActivo = activo === enlace.href;

        return (
          <a
            key={enlace.href}
            href={enlace.href}
            onClick={() => setActivo(enlace.href)}
            aria-current={esActivo ? "location" : undefined}
            className={`relative rounded text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
              esActivo ? "text-carbon" : "text-carbon/60 hover:text-carbon"
            }`}
          >
            {enlace.label}
            <span
              aria-hidden="true"
              className={`absolute -bottom-1.5 left-0 h-0.5 w-full rounded-full bg-signal transition-opacity duration-200 ease-ui ${
                esActivo ? "opacity-100" : "opacity-0"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}
