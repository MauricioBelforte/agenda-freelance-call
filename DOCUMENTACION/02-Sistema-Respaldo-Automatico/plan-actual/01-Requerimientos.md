# Componente: Sistema de Respaldo Automático - Requerimientos (Plan Actual)

## 1. Problema
El sistema actual usa `localStorage` del navegador para guardar los datos diarios. Cuando el usuario cierra el navegador o este borra los datos, toda la información se pierde. Se necesita un sistema más robusto que guarde los datos en archivos JSON en el filesystem.

## 2. Objetivos
- Guardar los datos diarios en archivos JSON en carpetas del sistema
- Crear respaldos automáticos a las 8 PM sin necesidad de tener el navegador abierto
- Permitir recuperar datos desde la carpeta de respaldo si no hay datos en la carpeta oficial
- Funcionar sin necesidad de instalar Python u otros lenguajes
- Iniciar automáticamente con Windows

## 3. Alcance
- Servidor HTTP local en PowerShell (puerto 8080)
- API REST para guardar/cargar datos en archivos JSON
- Scheduler interno para respaldo automático a las 8 PM (hora Argentina UTC-3)
- Dos carpetas: `data/exports/` (oficial) y `data/backups/` (respaldo)
- Script de inicio automático con Windows
- Modificación de la web app para comunicarse con el servidor

## 4. Restricciones
- No requiere Python ni Node.js
- Usa PowerShell (incluido en Windows)
- El cliente solo abre Chrome desde favoritos (`http://localhost:8080`)
- El servidor debe iniciar con Windows automáticamente
- El respaldo de las 8 PM debe funcionar sin navegador abierto
- Zona horaria: Argentina (UTC-3) para el backup automático
- El cliente debe conservar el uso web local y señalar explícitamente si un cambio quedó pendiente de sincronizar al servidor.

## 5. Guardado automático continuo
- Cada alta o edición de llamada se escribe inmediatamente en `localStorage` y se envía al endpoint `POST /api/save-day` sin depender del botón Exportar.
- El navegador valida la respuesta de la API y muestra si el cambio quedó respaldado en archivos o solo en la caché local.
- Si el servidor falla, conservar una marca pendiente por fecha y reintentar al iniciar o navegar antes de aceptar una versión remota anterior.
- La solicitud usa `keepalive` para intentar finalizar el envío si se cierra la pestaña tras una modificación.
- La migración a aplicación Windows nativa se evalúa solo si la web local y el respaldo de archivos no satisfacen la persistencia requerida.

## 5. Requisitos Específicos de Prioridad de Archivos

### Para el Calendario y Cálculos (`load-day`):
1. **Prioridad alta**: `full_backup_*.json` que contenga el día solicitado
2. **Prioridad media**: `YYYY-MM-DD.json` (archivo diario)
3. **Prioridad baja**: `backups/YYYY-MM-DD.json` (solo para recuperación)

### Para el Backup Automático de las 8 PM:
- Si existe cualquier `full_backup_*.json` creado **después de las 20:00 del día anterior** y que contenga los datos del día actual → usar ese
- Si no existe o no contiene el día actual → usar `YYYY-MM-DD.json`

### Para el Listado de Días (`all-days`):
- Listar fechas `YYYY-MM-DD` de archivos directos
- También considerar fechas presentes en el contenido de `full_backup_*.json` cuando no exista el archivo diario equivalente