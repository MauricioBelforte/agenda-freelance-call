# Componente: Calculadora Freelance - Plan de Testings Vigente

## 3. Pruebas de mejoras de registro
- **Test E1 — Edición**: Editar inicio, fin y comentario conserva ID y tipo, recalcula duración/subtotal y actualiza el resumen diario y mensual.
- **Test E2 — Validación de edición**: Rechazar solo horas exactamente iguales sin modificar ni borrar el registro original; permitir segundos distintos dentro del mismo minuto; Cancelar descarta cambios.
- **Test E3 — Numeración**: Las llamadas aparecen numeradas en el orden visible y la numeración se recalcula al agregar o eliminar.
- **Test E4 — Conversión horaria**: Para fechas tanto de EST como de EDT, la hora de Estados Unidos corresponde al instante de una hora Argentina, muestra la abreviatura correcta y puede cambiar la fecha.
- **Test E5 — Turno manual**: Los valores ingresados en el formulario se persisten como horas de Argentina y se comparan con llamadas en la misma referencia.
- **Test E6 — Autoguardado**: Cada alta y edición persiste de inmediato en `localStorage`, envía `/api/save-day` con `keepalive` y comprueba la confirmación del servidor.
- **Test E7 — Falla de respaldo**: Si la API no responde o devuelve error, el dato queda en `localStorage` y la interfaz indica que falta el respaldo remoto sin afirmar éxito completo.
- **Test E8 — Regresión**: La entrada manual y en tiempo real y las reglas de cálculo existentes siguen operativas.
- **Test E9 — Reintento pendiente**: Tras un HTTP fallido, reiniciar o navegar a otra fecha y volver debe reenviar la versión local antes de aceptar datos remotos; la marca pendiente se elimina solo tras confirmación.

Este plan detalla los escenarios de prueba unitaria y de integración diseñados para identificar bugs y fallos de cálculo antes de cualquier validación manual por parte del usuario.

## 4. Tarifas configurables y presentación adaptable
- **Test C3 — Cálculo con tarifas nuevas**: Audio a \$0.20 y Video/Assignment a \$0.30; tres llamadas de 10 minutos deben sumar \$8.00.
- **Test D4 — Persistencia y validación**: Guardar tarifa cero debe conservarla; una tarifa negativa debe rechazarse sin alterar la configuración previa.
- **Test D4 — Recalculo mensual**: Los días ya guardados deben reflejar las tarifas actuales al consultar el resumen mensual.
- **Test D5 — Backup inválido**: Rechazar la importación de tarifas negativas sin reemplazar los días ni la configuración vigentes.
- **Test E10 — Formulario de tarifas**: El engranaje abre los valores persistidos; Cancelar no modifica datos; Guardar actualiza etiquetas, totales diarios y mensuales.
- **Test E11 — Tabla responsive**: En 360, 768, 1024 y 1280 px, verificar ausencia de scroll horizontal, etiquetas de celda y acciones accesibles; los comentarios no deben truncarse.
- **Test E12 — Legibilidad ampliada**: En 320, 360, 480, 600, 768, 1024, 1280 y 1920 px comprobar que el documento no exceda el viewport, que controles y resúmenes no se solapen y que las actividades mantengan una presentación legible.
- **Test E13 — Escritorio ancho**: Confirmar que la escala tipográfica y los márgenes reducidos aprovechan el ancho de Chrome sin alterar la disposición responsive.
- **Test E14 — Contraste del selector mensual**: Verificar las 13 opciones de `#monthly-picker` en Chrome; fondo oscuro y texto legible, con contraste mínimo de 4.5:1.
- **Test E15 — Escala tipográfica revisada**: En 320, 360, 480, 600, 768, 1024, 1280 y 1920 px verificar que la base sea 105% hasta 480 px y 115% por encima, y que el ancho del documento no exceda el viewport.
- **Test E16 — Selector de tipo**: Verificar que las opciones de `.input-group select` tengan fondo oscuro del tema y texto claro al desplegarse.
- **Test E17 — Edición menor a un minuto**: Aceptar inicio `10:15:05` y fin `10:15:45` aunque ambos pertenezcan al minuto 10:15.
- **Test E18 — Horario exactamente igual**: Rechazar `10:15` y `10:15:00` como el mismo instante.
- **Test E19 — Controles responsive de llamada**: En 320, 360, 390, 480, 540, 600, 668, 768, 900, 1024, 1050, 1150, 1279 y 1280 px, comprobar que Audio y Video no se corten, Assignment ocupe su fila, el botón principal quede dentro del panel y no haya desbordamiento horizontal.
- **Test E20 — Encabezado responsive**: En 320, 390, 480, 600, 668, 768, 900, 1024 y 1050 px, comprobar que el reloj permanezca a la derecha y el selector de fecha quede debajo sin solaparse con el reloj.
- **Test E21 — Etiqueta horaria de llamadas**: Comprobar que la tabla indique `EE. UU.` y la abreviatura EST o EDT según la fecha, sin mostrar el nombre de la ciudad.
- **Test E22 — Etiquetas breves del selector manual**: En la web, comprobar que Tipo muestre Audio, Video y Assignment sin el prefijo «Llamada» y que las opciones conserven los valores `audio`, `video` y `assignment`.

Resultados de E17 y E18: aprobados en `tests.html` (20/20 pruebas totales, 2026-12-31).

## 1. Escenarios de Pruebas Unitarias (`js/calculadora.js`)

### Escenario A: Cálculo de minutos de llamada (Regla de Redondeo Especial)
- **Test A1**: Llamada exacta (10:05:00 a 10:15:00) $\rightarrow$ Esperado: 10 minutos cobrados.
- **Test A2**: Llamada con segundos finales a descartar (10:05:00 a 10:15:30) $\rightarrow$ Esperado: 10 minutos cobrados.
- **Test A3**: Llamada iniciada al final de un minuto (10:23:58 a 10:26:56).
  - Duración real: 2m 58s.
  - Minutos de reloj implicados: 10:23, 10:24, 10:25, 10:26.
  - Esperado: 3 minutos cobrados (diferencia entre 10:26 y 10:23).
- **Test A4**: Llamada corta de menos de 1 minuto (10:10:05 a 10:10:55) $\rightarrow$ Esperado: 0 minutos cobrados.
- **Test A5**: Llamada cruzando el límite de la hora (10:58:30 a 11:02:15) $\rightarrow$ Esperado: 4 minutos cobrados (`11:02` - `10:58` = 4 minutos).

### Escenario B: Intersección con Turnos por Hora
- **Test B1**: Llamada completamente dentro de un turno.
  - Turno: 10:00 a 11:00.
  - Llamada: 10:15 a 10:45.
  - Esperado: 0 minutos cobrados freelance.
- **Test B2**: Llamada que termina fuera de un turno.
  - Turno: 10:00 a 11:00.
  - Llamada: 10:40:00 a 11:10:00.
  - Esperado: 10 minutos freelance (fuera del turno, de 11:00 a 11:10).
- **Test B3**: Llamada que empieza antes de un turno.
  - Turno: 10:00 a 11:00.
  - Llamada: 09:50:00 a 10:15:00.
  - Esperado: 10 minutos freelance (fuera del turno, de 09:50 a 10:00).
- **Test B4**: Llamada que abarca y supera un turno completo.
  - Turno: 10:00 a 11:00.
  - Llamada: 09:50 a 11:15.
  - Esperado: 25 minutos freelance (10 min de 09:50 a 10:00 + 15 min de 11:00 a 11:15).
- **Test B5**: Sin turnos creados.
  - Turno: Ninguno.
  - Llamada: 10:00 a 10:15.
  - Esperado: 15 minutos freelance.

### Escenario C: Cálculo de Ganancias Totales del Día
- **Test C1**: Día con 1 turno de 1 hora (\$7.50) y 1 llamada de audio de 10 minutos freelance (\$1.30) $\rightarrow$ Esperado: \$8.80 total.
- **Test C2**: Día con 2 turnos de 1 hora (\$15.00) y una llamada de video de 15 minutos (10 min dentro de turno, 5 min freelance) $\rightarrow$ Esperado: \$15.00 + (5 * 0.17) = \$15.85.

---

## 2. Pruebas de Integración y Flujo de Datos (`js/db.js`)
- **Test D1**: Almacenamiento y recuperación en localStorage para el día actual.
- **Test D2**: Consolidado mensual para un mes específico que tenga múltiples días registrados.
- **Test D3**: Validación del esquema al importar un JSON de copia de seguridad (manejo de datos corruptos).
