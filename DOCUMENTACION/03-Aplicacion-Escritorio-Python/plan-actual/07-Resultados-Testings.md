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
La suite actual de 14 pruebas cubre cálculos de llamadas y turnos, límites/solapamientos, conversión EST/EDT y cambio de fecha, persistencia atómica, corrupción de JSON, importación/exportación y conservación del archivo previo ante fallo de reemplazo. También verifica el guardado final al cerrar la ventana y que esta permanezca abierta si el guardado falla.

## Limitación pendiente
No se completó el ingreso interactivo en los campos de Tkinter mediante la automatización disponible. No se sortearon las restricciones de interacción nativa; la validación manual integral de altas/ediciones y la carpeta definitiva de datos quedan para la sesión con el cliente.

## Verificación de distribución
- Release pública `v1.0.0`: [Agenda Freelance para Windows](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.0.0).
- GitHub confirma el asset `AgendaFreelance.exe` con tamaño de 10.911.770 bytes y digest SHA-256 `712304d2857f5f16a9cb71851e63e1f6d0c351f7710c4e514926971551480d09`, coincidente con el ejecutable probado.
- Se mantiene la limitación anterior: la publicación no reemplaza la validación manual integral de los formularios ni confirma con el cliente la ubicación definitiva de datos.
