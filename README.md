# 🔥 Chispa — tu rutina, a tu manera

App web instalable (PWA), en español, para quien odia o no sabe por dónde empezar con el ejercicio.

- **Rutina personalizada** según objetivo, tipo de cuerpo, nivel, equipo, días y minutos. Totalmente editable (cambiar/añadir/quitar ejercicios, series, reps, día de la semana).
- **Juego**: Chispa (mascota que evoluciona), XP, niveles, racha que perdona un día de descanso, 19 insignias, retos diarios y semanales, ruleta de mini-retos.
- **Anti-desmotivación**: modo "solo 5 minutos", versión suave si vienes sin energía, progresión automática.
- **Recordatorios**: entreno, agua, pausas activas, sueño y pesaje. Avisos en la app + exportación a calendario (.ics) para alarmas fiables con la app cerrada.
- **Progreso**: peso con gráfica y fecha estimada a ritmo sano, mapa de constancia de 12 semanas.
- Datos 100% locales (localStorage), con exportar/importar.

## Usar
Sirve la carpeta con cualquier servidor estático (`python3 -m http.server`) o publícala en GitHub Pages y ábrela en el celular → "Añadir a pantalla de inicio".

## Créditos
Las imágenes de los ejercicios (ex/*.gif) se generaron a partir de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (dominio público / Unlicense).

## ☁️ Guardar en la nube (Supabase)

La app ya trae el código de cuenta + sincronización; solo falta conectarla a tu proyecto:

1. Crea un proyecto gratis en https://supabase.com.
2. En **SQL Editor**, pega y ejecuta `supabase/schema.sql` (crea la tabla `chispa_state` con seguridad por usuario).
3. En **Project Settings → API** copia la **Project URL** y la clave **anon public** y pégalas en `cloud-config.js`.
   (Nunca uses la clave `service_role` en la app.)
4. En **Authentication → Providers → Email**, si no quieres confirmar por correo, desactiva "Confirm email".
5. Publica la carpeta (p. ej. GitHub Pages) y en la pestaña **Yo → Nube** crea tu cuenta.

La app sigue funcionando sin conexión: guarda local y sincroniza cuando vuelve internet.
