# Log de Cambios - Sistema de Respaldo Automático

**Número:** 3
**Fecha:** 2026-07-31 02:53:00
**Descripción:** Implementación del sistema de respaldo automático con servidor PowerShell

## Problema
Los datos guardados en localStorage se perdían al cerrar el navegador porque Chrome borra localStorage de archivos abiertos con `file://`.

## Solución Implementada
Servidor HTTP PowerShell que corre en background, guarda datos en archivos JSON y crea respaldos automáticos a las 8 PM.

## Archivos Creados
- `backup_server.ps1` — Servidor HTTP PowerShell con API REST y scheduler 8 PM
- `iniciar_servidor.vbs` — Inicia el servidor en background sin ventana de consola
- `iniciar_agenda.bat` — Script para iniciar servidor + abrir Chrome
- `instalar_inicio_windows.bat` — Instala el servidor en el inicio de Windows
- `data/exports/` — Carpeta de datos diarios (oficial)
- `data/backups/` — Carpeta de respaldos automáticos

## Archivos Modificados
- `js/db.js` — Agregadas funciones syncFromServer(), guardarDiaServidor(), verificarServidor()
- `js/app.js` — DOMContentLoaded ahora es async y llama a syncFromServer() primero

## Cómo Usar
1. Ejecutar `iniciar_agenda.bat` (o doble clic)
2. Se abre Chrome en http://localhost:8080/
3. Agregar a favoritos
4. Para inicio automático con Windows: ejecutar `instalar_inicio_windows.bat`

## Estado
✅ Servidor funcionando en http://localhost:8080/
✅ API endpoints: status, save-day, load-day, all-days, backup
✅ Auto-backup a las 8 PM
✅ Sincronización automática al cargar la página
✅ Datos guardados en archivos JSON en data/exports/
✅ Recuperación desde backups si no hay datos en exports