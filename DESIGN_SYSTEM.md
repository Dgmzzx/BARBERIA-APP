---
name: Paper Signal
colors:
  canvas: '#ffffff'
  carbon: '#111111'
  signal: '#1591ea'
typography:
  display:
    fontFamily: Fraunces
    usage: Titulares, nombre del negocio y cifras editoriales
  body:
    fontFamily: Inter
    usage: Texto de lectura, formularios y navegación
  mono:
    fontFamily: JetBrains Mono
    usage: Horas, precios, etiquetas y datos tabulares
spacing:
  unit: 8px
  container-max: 1152px
  gutter-mobile: 16px
  gutter-desktop: 24px
rounded:
  control: 12px
  card: 16px
  pill: 9999px
---

## Estado de la migración

- **Portada (`/` y `/[negocio]`):** migrada a Paper Signal.
- **Reserva (`/[negocio]/reservar`):** migrada a Paper Signal con franja de próximos días, horarios agrupados por mañana/tarde, validación inline, resumen persistente y confirmación con acciones.
- **Login y panel (`/[negocio]/admin/*`):** migrados a Paper Signal en modo Operate: sidebar y tarjetas blancas sobre fondo `carbon/[0.025]`, navegación activa con tinte signal, acciones primarias signal/carbón, chips de estado con etiqueta textual y rojo semántico solo para peligro/cancelación.
- El tema claro es global (`color-scheme: light`, fondo `canvas`, texto `carbon`, foco y caret `signal`). Los tokens legacy oscuros (`ink`, `surface`, `cream`, `brass`, `line`) se retiraron de Tailwind y `globals.css`; la paleta activa es solo `canvas`, `carbon` y `signal`.

## Paleta y regla 60-30-10

La identidad se apoya en tres colores y sus tintes por opacidad. No se introducen hues nuevos.

- **60% blanco `#ffffff` (`canvas`):** fondo de la página, secciones claras, tarjetas y espacio negativo.
- **30% negro `#111111` (`carbon`):** tipografía principal, fotografía en blanco y negro, banda de horario/contacto y footer.
- **10% azul `#1591ea` (`signal`):** llamadas a la acción, indicador de disponibilidad, próximo cupo, numeración, precios y anillos de foco.

### Contraste

- El azul sobre blanco se reserva para textos grandes, rellenos, iconos y bordes. El texto pequeño sobre blanco va en `carbon` con opacidad 60% o superior.
- Los botones azules usan texto `carbon` para superar AA (contraste ≈ 5.6:1).
- El azul sobre negro se usa en textos pequeños porque supera AA (contraste ≈ 5.6:1).
- El estado nunca se comunica solo por color: siempre hay una etiqueta textual (“Abierto ahora”, “Cerrado ahora”, “Hoy”).

## Tipografía

- **Fraunces** para el nombre del negocio y titulares. Tamaños grandes, tracking negativo y `text-balance` en la portada.
- **Inter** para párrafos, navegación y controles.
- **JetBrains Mono** para horas, precios, etiquetas en mayúsculas y datos tabulares.

## Layout

- Contenedor máximo de 1152px con gutters de 16px en móvil y 24px en desktop.
- La portada alterna ritmo: hero blanco, “Cómo funciona”, servicios, “Tu barbero”, galería condicional, banda negra de horario/contacto, footer blanco.
- El hero es asimétrico en desktop (texto con lista breve de servicios + foto con tarjeta de estado superpuesta) y está compactado para que título, CTA y tarjeta entren sin scroll en 1366×768 y 1920×880. En móvil, la tarjeta ocupa el lugar del visual principal y la foto pasa a la banda negra.
- “Tu barbero” es una pieza única de dos columnas cuando hay foto configurada; sin foto muestra solo el nombre en tipografía display sobre carbón.
- La galería y la sección de barbero se alimentan de archivos locales (`public/galeria` y `public/images`); si no hay imágenes, la galería se oculta y el barbero se muestra solo con su nombre.
- Los datos de contacto públicos (WhatsApp, teléfono, dirección, Google Maps e Instagram) se editan en `lib/configuracion-negocio.ts`; los campos vacíos no se renderizan.
- Anclas con `scroll-mt` para que el header sticky no tape los títulos.

## Componentes

- **Botón primario:** fondo `signal`, texto `carbon`, radio 12px, altura mínima 44px, sombra azul suave al hover y `active:scale-[0.99]`.
- **Botón secundario:** borde `carbon/15`, fondo transparente, texto `carbon`.
- **Tarjeta de disponibilidad:** borde `carbon`, barra superior azul, estado “Abierto ahora”/“Cerrado ahora” con punto indicador, próximo cupo y CTA. Es el elemento que demuestra que la agenda está activa.
- **Menú de servicios:** filas numeradas, línea punteada entre nombre y precio en `RD$`, duración en mono y flecha que aparece al hover. Cada fila lleva a la reserva.
- **Banda negra:** horario semanal con el día actual resaltado por un punto azul y texto blanco; texto secundario en `canvas/80` para mantener contraste; contacto en tarjetas con iconos (ubicación/Google Maps, WhatsApp, teléfono e Instagram) y mapa incrustado de Google Maps si `googleMapsEmbedUrl` está configurado (si no, se muestra la foto interior).
- **Barra móvil:** CTA fija al hacer scroll, con estado y próximo cupo; respeta `safe-area-inset-bottom`.
- **Login admin:** tarjeta blanca con borde `carbon/10` sobre canvas limpio, línea signal, campos claros con foco azul, botón signal con texto carbón y error en rojo semántico.
- **Panel admin:** fondo de trabajo `carbon/[0.025]`, sidebar y tarjetas blancas con borde `carbon/10`, navegación activa `bg-signal/10` con icono signal, títulos Fraunces y horas/cifras en JetBrains Mono.
- **Estados de cita:** chips con etiqueta textual e icono/color de apoyo; pendiente con acento signal, en proceso con relleno carbón, completada/no asistió en tono neutro y cancelada en rojo semántico.
- **Diálogos admin:** superficie blanca, scrim `carbon/40`, campos claros y confirmación destructiva en rojo; conservan la misma lógica de ficha, reprogramación y cancelación.

## Movimiento

- Solo movimiento con propósito: pulso del indicador en vivo, transiciones de hover y aparición de la barra móvil.
- Todo el movimiento respeta `prefers-reduced-motion`; el scroll suave se desactiva con esa preferencia.
- No hay carruseles automáticos ni animaciones de entrada que oculten contenido.

## Fotografía

- Temporalmente se usan dos fotos de Pexels en blanco y negro (ver `public/images/CREDITOS.md`).
- Deben reemplazarse por fotos reales del local y del equipo cuando estén disponibles.
- La foto del barbero se configura en `lib/configuracion-negocio.ts` y se coloca en `public/images/`; la galería se lee automáticamente de `public/galeria/`.
- Tratamiento: escala de grises, contraste leve, encuadre editorial y sin filtros de color que rompan la paleta.

## Accesibilidad

- Foco visible en azul sobre blanco y en blanco/azul sobre negro.
- Objetivos táctiles de al menos 44px.
- Jerarquía de encabezados por sección y enlaces con texto descriptivo.
- El estado en vivo se anuncia con `aria-live="polite"` y no depende del color.
