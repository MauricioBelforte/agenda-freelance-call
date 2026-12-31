# Componente: Calculadora Freelance - Resultados de Testings Vigentes

## Estado de Ejecución
- **Fecha de Ejecución**: 2026-07-28 21:20
- **Resultado General**: ✅ EXITOSO (100% Correcto)
- **Tests Exitosos**: 12 / 12
- **Tests Fallidos**: 0 / 12

## Detalle por Caso de Prueba

### Escenario A: Cálculo de minutos de llamada
- Test A1 (Llamada exacta 10:05 a 10:15): ✅ PASSED — Retornó 10 minutos
- Test A2 (Llamada con descarte de segundos 10:05 a 10:15:30): ✅ PASSED — Retornó 10 minutos
- Test A3 (Llamada inicio con segundos 10:23:58 a 10:26:56): ✅ PASSED — Retornó 3 minutos
- Test A4 (Llamada corta 10:10:05 a 10:10:55): ✅ PASSED — Retornó 0 minutos
- Test A5 (Llamada cruce hora 10:58:30 a 11:02:15): ✅ PASSED — Retornó 4 minutos

### Escenario B: Intersección con Turnos por Hora
- Test B1 (Llamada dentro de turno): ✅ PASSED — Retornó 0 minutos freelance
- Test B2 (Llamada sale de turno 10:40→11:10): ✅ PASSED — Retornó 10 minutos freelance
- Test B3 (Llamada entra a turno 09:50→10:15): ✅ PASSED — Retornó 10 minutos freelance
- Test B4 (Llamada cruza todo el turno 09:50→11:15): ✅ PASSED — Retornó 25 minutos freelance
- Test B5 (Llamada sin turnos): ✅ PASSED — Retornó 15 minutos freelance

### Escenario C: Cálculo de ganancias totales del día
- Test C1 (Día mixto audio/turno): ✅ PASSED — Total $8.80
- Test C2 (Día mixto video/turno parcialmente superpuesto): ✅ PASSED — Total $15.85

## Notas
- La suite se ejecutó con `tests.html` abierto directamente desde el sistema de archivos (`file://`).
- El archivo `tests.html` incluye `js/calculadora.js` vía script convencional para evitar problemas de CORS.
- Todos los escenarios de la regla especial de redondeo (segundos iniciales a favor, descarte al final) fueron validados exitosamente.

## Regresión de interfaz y persistencia (2026-12-31)
- `tests.html`: 15/15 pruebas aprobadas (incluye 3 casos de cola de sincronización).
- Prueba integrada con fecha sintética: alta manual y respuesta remota confirmada; edición de horas/comentario persistida en `/api/load-day`; llamada de audio y video numeradas 1 y 2; turno manual guardado en la misma fecha.
- La tabla mostró cada hora argentina y su equivalente de Nueva York. El formateador devolvió 10:00 para 12:00 de Argentina el 15/01/2026 (EST) y 11:00 para 12:00 el 15/07/2026 (EDT).
- Con el endpoint de guardado respondiendo HTTP 503, el registro permaneció en `localStorage`, no apareció en el servidor y la UI informó que el respaldo quedaba pendiente.
- Una recarga posterior reenvió las dos llamadas locales, limpió la marca pendiente tras la confirmación y dejó ambas en el servidor. La navegación durante la falla también conservó el borrador local.
- La edición rechazó inicio y fin iguales sin cambiar el registro; Cancelar descartó un borrador de edición.
- En 16 cambios de viewport entre 360 y 1280 px, el ancho del documento no superó el viewport, “Hoy” permaneció dentro de su contenedor y el gradiente se mantuvo como una capa fija. Esto valida el layout y la estabilidad de estilos; no sustituye una medición visual prolongada cuadro por cuadro.
- Las fichas y registros usados para la prueba se eliminaron al finalizar; no se alteraron las fichas existentes.

## Tarifas configurables y tabla adaptable (2026-12-31)
- `tests.html`: 18/18 pruebas aprobadas. Se verificaron tarifas de Audio y Video/Assignment, aceptación de cero, rechazo de valores negativos, backups inválidos y recálculo mensual.
- Integración UI en contexto de navegador aislado: se agregó una llamada de Audio de 10 minutos, se cambió la tarifa a \$0.20 y el total diario y mensual se actualizaron a \$2.00; después de recargar, la tarifa siguió persistida. Las solicitudes de prueba al servidor se simularon y no se alteraron datos reales.
- Se abrió y cerró el diálogo de tarifas en la página local con Cancelar, sin modificar la configuración del navegador del cliente.
- En 360, 768, 1024 y 1280 px, la tabla mostró tarjetas etiquetadas en pantallas pequeñas y filas tabulares en escritorio. El ancho del documento no superó el viewport y las nueve celdas conservaron sus etiquetas; los comentarios dejaron de truncarse.
- La sincronización real continúa informando HTTP 500 para la ficha preexistente `2026-08-14.json`; los datos locales se conservaron y esa ficha no se modificó.

## Legibilidad responsive (2026-12-31)
- Se revisaron viewports entre 320 y 1920 px; el ancho del documento coincidió con el viewport. A 1912 px de ancho útil, `main` ocupó los 1912 px disponibles.
- A 768 px las actividades se distribuyeron en dos columnas; en móvil se usó una columna. No se observaron desbordamientos horizontales ni solapamientos en las actividades o los resúmenes revisados.
- Las herramientas permanecen al final de la página y las actividades ocupan su panel de ancho completo.

## Contraste del desplegable mensual (2026-12-31)
- Antes del ajuste, las opciones heredaban texto claro (`rgb(245, 245, 245)`) sobre fondo transparente, que podía mostrarse claro según el tema del sistema.
- `css/app.css` ahora asigna a las opciones fondo `rgb(27, 23, 38)` y conserva texto `rgb(245, 245, 245)`.
- En Chrome se comprobaron las 13 opciones: contraste calculado de **16.09:1**, superior al mínimo de 4.5:1. No se modificaron llamadas ni otros datos de la aplicación.
