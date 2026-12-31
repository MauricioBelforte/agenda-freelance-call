# Resultados de pruebas: servidor de respaldo y carga por fecha

## Entorno y resultado
- Windows PowerShell 5.1.26100.9818.
- El análisis sintáctico de `backup_server.ps1` no reportó errores.
- Se corrigió la incompatibilidad de `ConvertFrom-Json -Depth`, parámetro ausente en Windows PowerShell 5.1.
- `GET /api/status`, `index.html`, `css/app.css`, `js/app.js` y `tests.html`: HTTP 200.

## Escenarios ejecutados
- `GET /api/all-days`: 11 fechas existentes.
- De las 11 fichas existentes, 10 se cargaron como JSON válido con HTTP 200.
- La ficha `2026-08-14.json` no se pudo leer y no cuenta con backup JSON válido; `GET /api/load-day/2026-08-14` respondió HTTP 500 con JSON explicativo. El archivo no fue sobrescrito.
- `POST /api/save-day` con fecha temporal: HTTP 200 y archivo diario generado.
- Exportación temporal dañada con copia válida en backups: `GET /api/load-day` recuperó la llamada de prueba con HTTP 200.
- Los archivos sintéticos de prueba se eliminaron y la fecha `2099-02-20` volvió a responder vacía (HTTP 200).
- Suite web: 15/15; suite escritorio: 12/12.
- Cola de sincronización web: un HTTP 503 dejó el día y su marca pendientes en localStorage; navegar conservó los datos; después de recuperar el servidor, recargar reenvió los dos registros y limpió la marca tras la confirmación.

## Limitación de datos preexistentes
El proveedor de archivos de OneDrive informó que no estaba ejecutándose al intentar leer directamente `data/exports/2026-08-14.json`; no fue posible calcular su hash local ni recuperar su contenido. No se modificó el archivo. Para recuperar esa ficha se necesita el historial de versiones de OneDrive o una copia externa válida.
