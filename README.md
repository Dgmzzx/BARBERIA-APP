# Barbería App

Aplicación web de reservas para barberías con página pública por negocio y panel de administración. Construida con Next.js 14, TypeScript, Tailwind CSS y Supabase.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%26_Auth-green?logo=supabase)](https://supabase.com/)

## Funcionalidades

- **Página pública por negocio:** portada informativa en `/[slug]` con datos del negocio, horario, servicios y contacto; formulario de reserva en `/[slug]/reservar`.
- **Disponibilidad real:** horarios por día de la semana, varios bloques de atención por día, días bloqueados y horas ya ocupadas.
- **Panel de administración:** resumen del día, agenda, cambio de estado, reprogramación y cancelación con motivo.
- **Ficha de cliente:** datos de contacto, historial de citas e historial de cambios.
- **Gestión de servicios:** crear, editar, activar y desactivar servicios.
- **Configuración del negocio:** horarios semanales y bloqueo de fechas por vacaciones, feriados u otros motivos.
- **Avisos en tiempo real:** nuevas citas y recordatorios mediante Server-Sent Events.
- **Contacto por WhatsApp:** enlaces directos con mensajes prellenados para confirmar, reprogramar o cancelar una cita.
- **Correo opcional al negocio:** notificación con Resend al recibir una nueva reserva.

## Stack

- Next.js 14.2 (App Router) y React 18
- TypeScript 5
- Tailwind CSS 3
- Supabase (Postgres, Auth y Realtime)
- Resend (opcional)
- date-fns

