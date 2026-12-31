# Aplicación de escritorio Python - Resultados actuales

## Resultado automatizado en Windows
- `python -m unittest discover -s tests -v`: 14/14 pruebas aprobadas, incluyendo el guardado al cerrar y mantener abierta la ventana si falla.
- `python -m compileall -q agenda-escritorio`: correcto.
- PyInstaller generó `dist/AgendaFreelance.exe`; el ejecutable inició y la ventana permaneció activa.
- El cierre con la X ejecuta un último guardado; si falla, conserva la ventana abierta. Ambos casos tienen pruebas unitarias.
- La ventana Tkinter abrió y cerró correctamente. Las capturas revisadas en tamaño normal y maximizado no mostraron solapamientos.
- Resumen mensual con 365 fichas indexadas y 31 del mes cargadas: 0,09 s.
- Prueba adicional leyendo las 365 fichas individualmente: 2,505 s; el criterio vigente mide la consulta mensual, no la lectura total anual.

## Cobertura automatizada
Las 12 pruebas incluyen cálculos de llamadas y turnos, límites/solapamientos, conversión EST/EDT y cambio de fecha, persistencia atómica, corrupción de JSON, importación/exportación y conservación del archivo previo ante fallo de reemplazo.

## Limitación pendiente
No se completó el ingreso interactivo en los campos de Tkinter mediante la automatización disponible. No se sortearon las restricciones de interacción nativa; la validación manual integral de altas/ediciones y la carpeta definitiva de datos quedan para la sesión con el cliente.
