# Verificación integral de las aplicaciones web y de escritorio

**Fecha:** 2026-12-31 03:42:33

## Código original
- El servidor usaba `ConvertFrom-Json -Depth 20`, opción no disponible en Windows PowerShell 5.1, por lo que rechazaba JSON diarios válidos.
- Una ficha diaria ilegible sin respaldo válido podía terminar en una respuesta HTTP genérica.
- El layout web estrecho permitía desbordamiento horizontal y el fondo gradiente podía repintarse durante el redimensionado.
- El harness de `tests.html` impedía ejecutar sus casos por una declaración global duplicada.
- La sincronización web no distinguía suficientemente entre respaldo remoto exitoso y guardado local pendiente.

## Código nuevo
- `backup_server.ps1` lee JSON con sintaxis compatible con PowerShell 5.1, intenta recuperar una exportación desde un backup válido y devuelve un error JSON explícito si no existe una copia legible.
- `css/app.css` fija el gradiente en una capa del documento y limita el ancho mínimo intrínseco de las columnas.
- `tests.html` ejecuta la suite dentro de un ámbito aislado.
- `js/db.js` aplica timeout, valida las respuestas del servidor y registra fallos; `js/app.js` informa cuando el respaldo queda pendiente y conserva la copia local.
- Los días pendientes se marcan en localStorage y se reintentan al iniciar o navegar antes de aceptar una respuesta remota; la marca se limpia solo tras confirmación.
- Se implementaron y documentaron la edición/numeración de llamadas, la presentación de hora argentina y Nueva York, y la aplicación Python/Tkinter paralela con JSON diario.

## Verificación realizada
- Suite web: 15/15 pruebas aprobadas, incluyendo persistencia y reintento de cambios pendientes.
- Suite de escritorio: 12/12 pruebas aprobadas; `compileall` correcto; ejecutable Windows generado e iniciado.
- Windows PowerShell 5.1: análisis sintáctico sin errores; `/api/status`, archivos estáticos y 10 fichas válidas respondieron HTTP 200.
- La única ficha existente que no se pudo leer fue `2026-08-14.json`; el endpoint devolvió HTTP 500 con JSON explicativo. Se comprobó que no hay backup JSON válido y no se sobrescribió la ficha.
- `POST /api/save-day` y recuperación desde un backup temporal válido fueron probados; los archivos temporales se eliminaron.
- Prueba web integrada: alta, edición, persistencia remota, numeración, turno manual y conservación local ante HTTP 503.
- Tras simular HTTP 503, una navegación y recarga conservaron los cambios; al volver el servidor, ambas llamadas quedaron respaldadas y se limpió la marca pendiente. También se verificaron edición inválida y cancelación.
- Conversión horaria: 12:00 de Argentina se mostró como 10:00 en Nueva York en invierno y 11:00 en verano.
- En 16 cambios de ancho entre 360 y 1280 px no hubo desbordamiento horizontal; “Hoy” quedó dentro de su contenedor y el gradiente mantuvo su capa fija.
- Resumen mensual de escritorio con 365 fichas indexadas y 31 cargadas: 0,09 s.

## Limitaciones y seguimiento
- OneDrive informó que su proveedor no estaba disponible al intentar leer localmente `2026-08-14.json`; la ficha requiere recuperación desde el historial de versiones o una copia externa.
- La entrada interactiva completa en los formularios nativos Tkinter no pudo automatizarse de forma segura. Queda pendiente validarla manualmente con el cliente, junto con la carpeta definitiva de datos.
