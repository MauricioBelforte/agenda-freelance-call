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

## Ajuste tipográfico y contraste del selector manual (2026-12-31)
- La escala base de escritorio se redujo de 125% a 115%; hasta 480 px, de 112.5% a 105%.
- En Chrome se midieron los viewports 320, 360, 480, 600, 768, 1024, 1280 y 1920 px. La raíz computada fue 16.8 px en móvil y 18.4 px en los demás tamaños probados.
- El ancho del documento se mantuvo dentro del viewport en los ocho tamaños, y no se observó desbordamiento en las áreas de controles, formularios, encabezados, resúmenes y actividades revisadas.
- Las tres opciones de tipo manual reportaron fondo computado `rgb(27, 23, 38)` y texto `rgb(245, 245, 245)`, consistente con el tema oscuro y contraste 16.09:1.
- La validación automatizada solo consultó estilos y dimensiones; no ejecutó acciones para agregar, editar ni eliminar registros.

## Validación de edición de llamadas con segundos (2026-12-31)
- Se corrigió la comparación que antes ignoraba los segundos y rechazaba dos horarios distintos ubicados dentro del mismo minuto.
- `tests.html` verifica que `10:15:05` y `10:15:45` se acepten como distintos, y que `10:15` y `10:15:00` se rechacen como iguales.
- `tests.html`: 20/20 pruebas aprobadas, incluidas ambas condiciones.
- `agenda-escritorio`: 24/24 pruebas aprobadas; `compileall` completado correctamente.

## Encabezado y controles responsive (2026-12-31)
- En Chrome se midieron 17 viewports: 320, 360, 390, 480, 540, 600, 668, 768, 900, 1024, 1050, 1150, 1200, 1279, 1280, 1281 y 1440 px.
- En todos los tamaños probados, los textos de las modalidades quedaron dentro de sus botones, los controles se mantuvieron dentro de la tarjeta y el ancho del documento no superó el viewport.
- Hasta 1279 px, Audio y Video se muestran en dos columnas, Assignment en una fila completa y el botón Iniciar/Finalizar ocupa el ancho disponible. A 320 px se usa una sola columna para conservar etiquetas legibles.
- Hasta 1050 px, el reloj permanece a la derecha y el selector de fecha queda en una fila inferior; no se detectaron solapamientos.
- La captura visual a 668 px confirmó la jerarquía y distribución de los controles; a 320 px los elementos permanecen contenidos en el panel.
- La página fue recargada para aplicar el CSS y no se ejecutaron acciones de alta, edición ni eliminación de datos.

## Etiqueta horaria de Estados Unidos (2026-12-31)
- La tabla web muestra `EE. UU.:` seguido de la hora y la abreviatura de zona; ya no antepone `Nueva York:`.
- El formateador devolvió `10:00:00 EST` para las 12:00 de Argentina el 15/01/2026 y `11:00:00 EDT` para las 12:00 del 15/07/2026. La abreviatura continúa cambiando según la fecha.
- La etiqueta del reloj de escritorio también fue cambiada a `EE. UU.:`; `zoneinfo` conserva la abreviatura EST/EDT.
- No se agregaron, editaron ni eliminaron registros durante la verificación.

## Etiquetas breves del selector manual web (2026-12-31)
- `index.html` muestra «Audio», «Video» y «Assignment» en el campo Tipo, sin alterar los valores `audio`, `video` y `assignment`.
- Verificación en navegador: las tres etiquetas aparecen directamente en el selector y ninguna incluye el prefijo «Llamada».
- No se modificaron registros.
