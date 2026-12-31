# Aplicación de escritorio Python - Plan actual de testing

## Unitarias
- Minutos de llamada con y sin segundos, cruces horarios y duración inválida.
- Superposición de turnos en los bordes y llamadas que cruzan medianoche.
- Conversión Argentina/Nueva York en invierno, verano y cambio de fecha.
- Verificar que la etiqueta horaria identifique EE. UU. con EST/EDT y no muestre el nombre de una ciudad.
- Totales diarios/mensuales y redondeo monetario.

## Integración y errores
- Alta/edición/eliminación persiste en el archivo del día y sobrevive al reinicio.
- Una escritura fallida mantiene intacta la copia previa y muestra un error.
- JSON corrupto o esquema inválido se informa sin reemplazar datos existentes.
- Importar/exportar conserva llamadas, turnos, comentarios e identificadores.
- Cada cambio invoca el guardado automáticamente sin botón manual.
- Editar o agregar una llamada con horarios distintos dentro del mismo minuto debe permitirse; horas exactamente iguales deben rechazarse con un mensaje claro.

Resultado de esta validación: 24/24 pruebas unitarias aprobadas el 2026-12-31.
- Al cerrar con la X, se intenta guardar el día actual antes de destruir la ventana.
- Si falla ese guardado final, la ventana permanece abierta y permite reintentar.
- Guardar/cargar tarifas desde `data/tarifas.json`; aceptar cero y rechazar negativos, infinitos y valores no numéricos.
- Cambiar la tarifa y verificar el recálculo del día actual y de todos los días del mes.
- Exportar e importar tarifas junto con días; un backup antiguo sin `tarifas` debe importar los valores iniciales.
- Un JSON de tarifas inválido debe informarse y no sobrescribir datos válidos; un backup con tarifas inválidas debe rechazarse antes de crear fichas.

## Windows y rendimiento
- Ejecutar el paquete de pruebas con `python -m unittest discover -s tests`.
- Abrir/cerrar la ventana repetidamente y verificar que no quede proceso servidor.
- Medir el resumen mensual con 365 fichas diarias: enumerar el año y cargar las 31 del mes en menos de 2 segundos.
- Verificar que el `.exe` inicia en Windows sin instalación de Python ni consola adicional.
- Probar resoluciones 1920x1080, 1366x768, 1024x600 y 720x600; la geometría inicial no debe exceder la pantalla.
- Cargar 60 llamadas sintéticas aisladas; todas deben renderizarse, la tabla debe mostrar barras de scroll y el resumen/estado deben permanecer visibles.
- Mover manualmente la barra vertical hasta el extremo inferior; deben verse las últimas llamadas, incluida la 60, mientras el resumen y el estado permanecen visibles. Usar exclusivamente datos sintéticos aislados.
