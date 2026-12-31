# Componente: Sistema de Respaldo Automático - Diseño

## Arquitectura
```
Cliente (Chrome) → Servidor PowerShell (localhost:8080) → Archivos JSON
                        ↓
               Scheduler (8 PM) → data/backups/
```

## Componentes
1. **backup_server.ps1** - Servidor HTTP PowerShell con System.Net.HttpListener
2. **js/db.js** - Modificado para comunicarse con el servidor via fetch()
3. **iniciar_servidor.vbs** - Inicia el servidor en background sin ventana
4. **iniciar_agenda.bat** - Script para iniciar servidor + Chrome
5. **instalar_inicio_windows.bat** - Agrega el servidor al inicio de Windows

## API Endpoints
- `GET /api/status` - Verificar estado del servidor
- `POST /api/save-day` - Guardar datos de un día
- `GET /api/load-day/YYYY-MM-DD` - Cargar datos de un día
- `GET /api/all-days` - Obtener lista de días guardados
- `POST /api/backup` - Crear respaldo manual

## Flujo de Datos
1. Usuario agrega llamada → app.js → guardarDia() → localStorage + fetch → servidor → data/exports/YYYY-MM-DD.json
2. Al cargar página → app.js → syncFromServer() → servidor → localStorage → renderizar
3. A las 8 PM → servidor → copia data/exports/ → data/backups/
4. Si día no existe en exports → servidor → busca en backups → copia a exports → devuelve