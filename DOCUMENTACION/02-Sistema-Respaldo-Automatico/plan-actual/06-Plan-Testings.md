# Plan de pruebas: robustez de inicio y carga por fecha

| Escenario | Criterio de éxito |
|---|---|
| Servidor correcto ya activo | El gestor no crea otro proceso y `/api/status` responde `backup_server`. |
| PowerShell antiguo en 8080 | El gestor lo reemplaza y registra la acción. |
| Otra aplicación en 8080 | El gestor no la cierra y registra el bloqueo. |
| Navegación por fecha guardada | La app consulta `load-day` y muestra las fichas del JSON. |
| Error de red | La app conserva la caché local y oculta el loader. |
| Alta/edición con servidor disponible | localStorage se actualiza y `/api/save-day` confirma `success`; la UI muestra sincronización completada. |
| Cierre inmediato tras un cambio | La solicitud de guardado se envía con `keepalive` y se verifica que servidor reciba el JSON diario. |
| Servidor desconectado o error HTTP | El día permanece en localStorage y el estado indica claramente que el respaldo remoto está pendiente. |
| Falla de localStorage | La UI informa el error y no muestra un estado de guardado correcto. |
| Horas ingresadas en Argentina | El JSON diario conserva esos valores sin conversión dependiente de la zona del equipo. |
| Windows PowerShell 5.1 | El parser acepta `backup_server.ps1` y lee JSON válido sin parámetros no disponibles en esa versión. |
| Exportación corrupta con backup válido | `GET /api/load-day` devuelve el contenido recuperado del backup. |
| Exportación ilegible sin backup válido | `GET /api/load-day` devuelve HTTP 500 con JSON explicativo y no sobrescribe la ficha. |
| Integridad del listado | `GET /api/all-days` enumera únicamente archivos diarios y fechas de backups válidos. |
| Reintento al iniciar | Si `all-days` aún no lista una fecha pendiente, `syncFromServer()` reenvía la copia local y limpia la marca solo tras `success: true`. |
| Navegación de día pendiente | `cargarDiaDesdeServidor()` no aplica la respuesta remota sobre un día pendiente y reintenta primero la copia local. |
