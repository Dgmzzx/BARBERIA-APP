---
version: 1
slug: "app-negocio-admin-panel-page-tsx"
primary_target: "app/[negocio]/admin/panel/page.tsx"
related_targets: ["app/[negocio]/admin/login/page.tsx","components/AdminSidebar.tsx","components/PanelCitas.tsx"]
---

# Admin — login y panel

Surface: `/[negocio]/admin/*` (login y todo el panel). Modo: Operate.

## Direction contract

**THESIS:** El panel es el libro del día de la barbería: una agenda cronológica con marcas de hora y cifras en mono sobre Paper Signal, con el azul reservado para señalar acción y estado pendiente, no para decorar.

**OWN-WORLD:** Paleta Paper Signal fijada por el usuario (canvas #ffffff, carbon #111111, signal #1591ea); área de trabajo `carbon/[0.025]`, sidebar y tarjetas blancas con bordes `carbon/10`, navegación activa con tinte signal, acción primaria `bg-signal text-carbon`; campos y botones con el vocabulario del formulario público (bordes carbon/15, fondo canvas, foco y caret signal); Fraunces solo en títulos, JetBrains Mono para horas, cifras y etiquetas; rojo únicamente para peligro/error/cancelación; chips de estado claros con etiqueta textual.

**STORY:** El dueño abre el panel y en segundos sabe cuántas citas hay hoy, cuántas esperan confirmación y qué sigue; actúa con un toque: confirmar, reprogramar, avisar por WhatsApp, abrir la ficha del cliente.

**FIRST VIEWPORT (login):** pórtico de marca centrado sobre canvas limpio con línea signal, logo, nombre del negocio en Fraunces, tarjeta de acceso blanca con campos etiquetados, error con recuperación y enlace de vuelta a la reserva pública.

**FIRST VIEWPORT (panel):** la fecha del día como título, una franja única de resumen (citas hoy / pendientes / completadas) y la agenda de hoy en filas con gutter de hora.

**FORM:** rework code-led dentro del mundo del sistema fijado por el usuario; sin torneo de conceptos; seed: none (unavailable).

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
