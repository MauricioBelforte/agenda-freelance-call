# Aplicación de escritorio Python - Plan inicial de testing

## Unitarias
- Minutos cobrados: segundos iniciales/finales, cruce de hora y medianoche.
- Minutos fuera de turno: llamadas dentro, parcialmente solapadas y sin turnos.
- Resumen diario/mensual: tarifas, conteos y precisión monetaria.
- Conversión Argentina/Nueva York en fechas de EST, EDT y cambio de día.

## Integración y errores
- Crear, editar y eliminar una llamada/turno y verificar el JSON persistido.
- Guardar JSON inválido o con estructura incompleta sin sobrescribir una ficha válida.
- Simular error de escritura y comprobar que la ficha original se conserva.
- Cerrar y volver a abrir, recuperando todos los registros.
- Importar/exportar la estructura JSON compatible.

## Rendimiento/distribución
- Cargar historial de 365 días en un tiempo aceptable para un usuario individual.
- Abrir el ejecutable en Windows sin Python instalado y sin servidor residente.
- Confirmar que cerrar la ventana finaliza el proceso y que los datos permanecen en disco.
