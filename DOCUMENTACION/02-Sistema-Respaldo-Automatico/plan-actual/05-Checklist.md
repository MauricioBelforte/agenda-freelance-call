# Componente: Sistema de Respaldo Automático - Checklist (Plan Actual)

### Mejora de autoguardado y disponibilidad
- [x] Validar y presentar el resultado del guardado local y remoto para cada alta o edición
- [x] Mantener el guardado local si el servidor no está disponible y señalar el respaldo pendiente
- [x] Revisar la decisión de mantener aplicación web frente a una migración nativa
- [x] Mantener compatibilidad JSON con Windows PowerShell 5.1
- [x] Responder con error JSON explícito si la exportación y el backup son ilegibles
- [x] Recuperar una exportación corrupta cuando existe un backup válido
- [x] Conservar y reintentar escrituras locales pendientes al iniciar y navegar

## Tareas Completadas

- [x] Reforzar el inicio automático con verificación de API y manejo seguro de conflictos de puerto
- [x] Sincronizar las fichas desde el servidor al navegar por una fecha

### Fase 1: Diseño y Planificación
- [x] Análisis del problema (localStorage no persistente con file://)
- [x] Evaluación de alternativas (Python, Node.js, PowerShell, Chrome Extension)
- [x] Decisión: Usar PowerShell HTTP Server
- [x] Diseño de arquitectura de carpetas (exports/ y backups/)
- [x] Definición de prioridad de archivos

### Fase 2: Implementación del Servidor
- [x] Creación de `backup_server.ps1` con System.Net.HttpListener
- [x] Implementación de endpoint `GET /api/status`
- [x] Implementación de endpoint `POST /api/save-day`
- [x] Implementación de endpoint `GET /api/load-day/YYYY-MM-DD`
- [x] Implementación de endpoint `GET /api/all-days`
- [x] Implementación de endpoint `POST /api/export-full`
- [x] Implementación de endpoint `POST /api/backup`
- [x] Filtrado de archivos por patrón de fecha en `all-days`
- [x] Lógica de prioridad en `load-day` (full_backup > export > backup)
- [x] Lógica de prioridad en backup automático (full_backup si fue creado después de las 20:00)

### Fase 3: Integración con la Web App
- [x] Modificación de `js/db.js`:
  - [x] Función `syncFromServer()`
  - [x] Función `guardarDiaServidor()`
  - [x] Función `verificarServidor()`
- [x] Modificación de `js/app.js`:
  - [x] DOMContentLoaded async con syncFromServer()
  - [x] Botón "Exportar" guarda en full_backup sin descargar
- [x] Modificación de `js/calculadora.js` (si fue necesario)

### Fase 4: Scripts de Inicio
- [x] Creación de `iniciar_servidor.vbs` (inicio en background)
- [x] Creación de `iniciar_agenda.bat` (servidor + Chrome)
- [x] Creación de `instalar_inicio_windows.bat` (inicio automático con Windows)

### Fase 5: Pruebas y Verificación
- [x] Prueba de inicio del servidor
- [x] Prueba de endpoint `/api/status`
- [x] Prueba de guardado de datos (`save-day`)
- [x] Prueba de carga de datos (`load-day`)
- [x] Prueba de listado de días (`all-days`)
- [x] Prueba de export completo (`export-full`)
- [x] Prueba de backup manual (`backup`)
- [x] Verificación de zona horaria Argentina (UTC-3)
- [x] Verificación de prioridad de archivos
- [x] Verificación de filtrado de full_backup en all-days

### Fase 6: Documentación
- [x] Creación de `plan-actual/01-Requerimientos.md`
- [x] Creación de `plan-actual/02-Analisis.md`
- [x] Creación de `plan-actual/03-Diseno.md`
- [x] Creación de `plan-actual/04-Codigo.md`
- [x] Creación de `plan-actual/05-Checklist.md`
- [x] Actualización de documentos generales (si aplica)

## Tareas Pendientes

### Mejoras Futuras
- [ ] Implementar rotación de logs en `data/server.log`
- [ ] Agregar endpoint para ver logs del servidor
- [ ] Implementar compresión de backups antiguos
- [ ] Agregar interfaz web para ver estado del servidor
- [ ] Implementar backup incremental (solo cambios)
- [ ] Agregar notificaciones de backup en la UI

### Testing
- [x] Crear plan de testings automatizados
- [ ] Probar con diferentes zonas horarias
- [x] Probar con archivos JSON corruptos sin backup válido
- [x] Probar recuperación desde backup válido
- [ ] Probar concurrencia (múltiples requests simultáneos)

## Notas
- El servidor funciona correctamente en Windows 10/11
- PowerShell 5.1+ requerido
- El puerto 8080 debe estar disponible
- El backup automático se ejecuta a las 20:00 hora Argentina (UTC-3)
- Los archivos `full_backup_*` tienen prioridad alta para el calendario
