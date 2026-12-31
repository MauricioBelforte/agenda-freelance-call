# Componente: Sistema de Respaldo Automático - Código (Plan Actual)

**Guardado actualizado:** persiste en localStorage antes del respaldo remoto; envía el JSON con `keepalive`, valida respuesta HTTP y `success`, y devuelve el estado de ambos destinos. La interfaz muestra si el respaldo remoto quedó pendiente.

**Compatibilidad del servidor:** `Leer-JsonArchivo()` usa `ConvertFrom-Json` sin el parámetro `-Depth`, que no existe en Windows PowerShell 5.1. Si una exportación diaria no se puede leer, `GET /api/load-day` intenta un backup válido; si tampoco existe, devuelve HTTP 500 con JSON explicativo y conserva los archivos originales.

**Reintento local:** `db.js` guarda `pendientesServidor[fecha]` en el mismo write local que el día. Los reintentos de inicio/navegación envían ese día antes de leer la copia remota; la marca solo se limpia con confirmación y una respuesta remota vieja no reemplaza datos pendientes.

## Archivos Modificados/Creados

### 1. `backup_server.ps1` (Creado)
Servidor HTTP PowerShell en puerto 8080.

**Funciones principales:**
- `Crear-RespaldoAutomatico()`: Crea backup en `data/backups/` a las 8 PM
- `Servir-Estatico()`: Sirve archivos HTML, CSS, JS, JSON
- `Responder-JSON()`: Responde con JSON al cliente
- `Leer-Body()`: Lee el body de requests POST

**Endpoints:**
- `GET /api/status` - Estado del servidor
- `POST /api/save-day` - Guarda datos de un día
- `GET /api/load-day/YYYY-MM-DD` - Carga datos con prioridad
- `GET /api/all-days` - Lista días disponibles
- `POST /api/export-full` - Guarda export completo
- `POST /api/backup` - Trigger manual de backup

**Lógica de prioridad:**
- Zona horaria Argentina (UTC-3) para determinar las 8 PM
- Prioridad en load-day: `full_backup_*.json` que contenga el día solicitado > export diario > backup
- Prioridad en backup: `full_backup_*.json` (si fue creado después de las 20:00 del día anterior y contiene el día actual) > export diario

### 2. `js/db.js` (Modificado)
Agregadas funciones para comunicación con el servidor.

**Funciones agregadas:**
- `syncFromServer()`: Sincroniza datos del servidor al cargar la página
- `guardarDiaServidor(fecha, dia)`: Guarda día en el servidor (fire-and-forget)
- `verificarServidor()`: Verifica si el servidor está disponible

**Comportamiento:**
- Guarda en localStorage siempre
- Intenta guardar en servidor si está disponible
- No bloquea la UI si el servidor no está disponible

### 3. `js/app.js` (Modificado)
Modificaciones para integración con el servidor.

**Cambios:**
- `DOMContentLoaded`: Ahora es async y llama a `syncFromServer()` antes de renderizar
- `ejecutarExportarDatos()`: Ahora guarda en `full_backup_YYYY-MM-DD.json` sin descargar
- Botón "Exportar": No descarga el archivo, solo lo guarda en el servidor

### 4. `iniciar_servidor.vbs` (Creado)
Script VBS para iniciar el servidor en background sin ventana.

```vbscript
Set objShell = CreateObject("WScript.Shell")
objShell.Run "powershell -ExecutionPolicy Bypass -WindowStyle Hidden -File backup_server.ps1", 0, False
```

### 5. `iniciar_agenda.bat` (Creado)
Batch script para iniciar servidor + abrir Chrome.

```batch
@echo off
start /b powershell -ExecutionPolicy Bypass -WindowStyle Hidden -File backup_server.ps1
timeout /t 3 /nobreak >nul
start chrome http://localhost:8080
```

### 6. `instalar_inicio_windows.bat` (Creado)
Instala el servidor en el inicio de Windows.

```batch
@echo off
set SCRIPT_PATH=%~dp0iniciar_servidor.vbs
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v "AgendaFreelanceServer" /t REG_SZ /d "wscript.exe \"%SCRIPT_PATH%\"" /f
echo Servidor instalado en el inicio de Windows
pause
```

## Logs Relacionados

### `data/server.log`
Registro de actividad del servidor:
- Inicios del servidor
- Backups automáticos creados
- Recuperaciones desde backup

### `Logs/03-SISTEMA_RESPALDO_AUTOMATICO_2026-07-31_02-53-00.md`
Log de implementación del componente.

## Estructura de Datos

### `data/exports/YYYY-MM-DD.json`
```json
{
  "turnos": [
    { "id": "t_123", "inicio": "12:00", "fin": "13:00" }
  ],
  "llamadas": [
    { "id": "ll_456", "inicio": "12:00:00", "fin": "12:07:00", "tipo": "audio", "comentario": "..." }
  ]
}
```

### `data/exports/full_backup_YYYY-MM-DD.json`
```json
{
  "dias": {
    "2026-07-29": { "turnos": [...], "llamadas": [...] },
    "2026-07-30": { "turnos": [...], "llamadas": [...] }
  },
  "tarifas": { "audio": 0.13, "video": 0.17, "hora": 7.5 }
}
```

### `data/backups/YYYY-MM-DD.json`
Copia de seguridad del día (mismo formato que `YYYY-MM-DD.json`)

### Manejo de fichas ilegibles
- La ficha diaria se lee sin reescribirla.
- Si falla, se intenta una copia JSON válida en `data/backups/`.
- Si no hay copia válida, se responde `{ "success": false, "error": "..." }` con HTTP 500 para que la interfaz conserve la caché local e informe la sincronización incompleta.

## Flujo de Código

### Guardado de datos:
1. `app.js`: `guardarDia(fecha, dia)` → persiste local y espera el resultado de sincronización
2. `db.js`: `guardarDiaServidor()` → `fetch('/api/save-day', { method: 'POST', body: ..., keepalive: true })` y valida respuesta
3. `backup_server.ps1`: Recibe POST → guarda en `data/exports/YYYY-MM-DD.json`

### Carga de datos:
1. `app.js`: `syncFromServer()` → `fetch('/api/all-days')` + `fetch('/api/load-day/...')`
2. `backup_server.ps1`: Verifica full_backup > export diario > backup
3. `db.js`: `cargarBaseDatos()` → retorna datos desde localStorage
4. `app.js`: `cargarDatosDiaActual()` → renderiza en el DOM

### Backup automático:
1. Cada request al servidor ejecuta `Crear-RespaldoAutomatico()`
2. Verifica si hora Argentina >= 20:00
3. Si es un nuevo día, verifica si existe full_backup creado después de las 20:00 del día anterior
4. Copia el archivo correspondiente a `data/backups/YYYY-MM-DD.json`