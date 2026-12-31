# Componente: Sistema de Respaldo Automático - Diseño (Plan Actual)

#### Confirmación del autoguardado
1. La capa de datos serializa el día en `localStorage`; si falla, informa error y no declara el cambio guardado.
2. Envía el mismo día a `/api/save-day` con `keepalive: true` y valida tanto HTTP como `{ success: true }`.
3. `app.js` actualiza un indicador accesible: sincronizado, guardado solo localmente o error local.
4. La UI no espera al usuario ni requiere Exportar para conservar el progreso; Exportar sigue siendo una copia adicional.
5. Si falla el servidor, `pendientesServidor[fecha]` queda persistido junto al día. Al iniciar o navegar, el cliente reenvía esa copia antes de leer datos remotos y quita la marca solo tras confirmación.

Los tiempos almacenados se interpretan como Argentina. La tabla de llamadas transforma cada hora usando la fecha seleccionada y `America/New_York`, con las reglas EST/EDT del navegador.

## Arquitectura
```
Cliente (Chrome) → Servidor PowerShell (localhost:8080) → Archivos JSON
                        ↓
               Scheduler (8 PM Argentina) → data/backups/
```

## Componentes Principales

### 1. Servidor PowerShell (`backup_server.ps1`)
- **Puerto**: 8080
- **Tecnología**: System.Net.HttpListener
- **Zona horaria**: Argentina (UTC-3)
- **Funcionalidades**:
  - Servir archivos estáticos (HTML, CSS, JS)
  - API REST para guardar/cargar datos
  - Scheduler de backup automático a las 8 PM
  - Filtrado de archivos por patrón de fecha

### 2. Scripts de Inicio
- **`iniciar_servidor.vbs`**: Inicia el servidor en background sin ventana
- **`iniciar_agenda.bat`**: Inicia servidor + abre Chrome
- **`instalar_inicio_windows.bat`**: Instala en inicio de Windows

### 3. Modificaciones a la Web App
- **`js/db.js`**: 
  - Agregadas funciones `syncFromServer()`, `guardarDiaServidor()`, `verificarServidor()`
  - Guarda en localStorage + servidor (fire-and-forget)
  - Sincroniza datos del servidor al cargar la página
  
- **`js/app.js`**:
  - Botón "Exportar" guarda en `full_backup_YYYY-MM-DD.json` (sin descarga)
  - DOMContentLoaded async que llama a `syncFromServer()` primero

## API Endpoints

### `GET /api/status`
- Verifica estado del servidor
- Respuesta: `{ status: "ok", server: "backup_server", time: "..." }`

### `POST /api/save-day`
- Guarda datos de un día específico
- Body: `{ fecha: "YYYY-MM-DD", dia: { turnos: [], llamadas: [] } }`
- Guarda en: `data/exports/YYYY-MM-DD.json`

### `GET /api/load-day/YYYY-MM-DD`
- Carga datos de un día con prioridad:
  1. `full_backup_*.json` que contenga el día solicitado
  2. `YYYY-MM-DD.json` (archivo diario)
  3. `backups/YYYY-MM-DD.json` (solo para recuperación)
- Si se usa un `full_backup_*.json`, extrae únicamente los datos del día solicitado
- Si carga desde backups, lo copia a exports automáticamente

### `GET /api/all-days`
- Lista todos los días disponibles
- Incluye fechas `YYYY-MM-DD` de archivos directos en `exports/` y `backups/`
- También puede incluir fechas encontradas dentro de `full_backup_*.json` cuando no existe el archivo diario equivalente
- Respuesta: `{ dias: ["2026-07-29", "2026-07-30", ...] }`

### `POST /api/export-full`
- Guarda export completo del botón "Exportar"
- Body: JSON completo de la base de datos
- Guarda en: `data/exports/full_backup_YYYY-MM-DD.json`

### `POST /api/backup`
- Trigger manual del backup automático
- Crea respaldo en `data/backups/`

## Flujo de Datos

### 1. Registro Diario
```
Usuario agrega llamada/turno
    ↓
app.js → guardarDia()
    ↓
localStorage (caché local)
    ↓
fetch() → POST /api/save-day
    ↓
backup_server.ps1 → data/exports/YYYY-MM-DD.json
```

### 2. Carga de Calendario
```
Usuario navega a un día
    ↓
app.js → syncFromServer() (si está disponible)
    ↓
fetch() → GET /api/load-day/YYYY-MM-DD
    ↓
backup_server.ps1:
  1. Verifica `full_backup_*.json` que contenga el día solicitado → si existe, extrae ese día
  2. Verifica YYYY-MM-DD.json → si existe, lo usa
  3. Verifica backups/YYYY-MM-DD.json → si existe, lo copia a exports y lo usa
    ↓
localStorage → cargarDatosDiaActual() → renderizarTabla()
```

### 3. Backup Automático (8 PM)
```
Cada request al servidor
    ↓
Verifica si hora Argentina >= 20:00
    ↓
Si es un nuevo día:
  1. Verifica si existe algún `full_backup_*.json` creado después de las 20:00 del día anterior que contenga el día actual
  2. Si existe → extrae ese día y lo usa para el backup
  3. Si no existe → usa YYYY-MM-DD.json
  4. Copia a data/backups/YYYY-MM-DD.json
```

### 4. Export Manual
```
Usuario presiona "Exportar Copia JSON"
    ↓
app.js → exportarDatos()
    ↓
POST /api/export-full
    ↓
backup_server.ps1 → data/exports/full_backup_YYYY-MM-DD.json
    ↓
Toast: "Copia de seguridad guardada en data/exports/"
```

## Estructura de Carpetas

```
agenda/
├── data/
│   ├── exports/
│   │   ├── 2026-07-29.json              ← Datos diarios (calendario)
│   │   ├── 2026-07-30.json
│   │   ├── 2026-07-31.json
│   │   └── full_backup_2026-07-31.json  ← Export manual (prioridad alta)
│   └── backups/
│       ├── 2026-07-29.json              ← Respaldo automático 8 PM
│       ├── 2026-07-30.json
│       └── 2026-07-31.json
├── backup_server.ps1
├── iniciar_servidor.vbs
├── iniciar_agenda.bat
└── instalar_inicio_windows.bat
```

## Consideraciones de Diseño

### Por qué PowerShell:
- No requiere instalación (incluido en Windows)
- System.Net.HttpListener es nativo y eficiente
- Puede correr en background sin ventana
- Acceso completo al filesystem

### Por qué dos carpetas (exports/ y backups/):
- `exports/`: Datos activos que usa el calendario
- `backups/`: Seguro contra corrupción o eliminación accidental
- Separación de responsabilidades

### Por qué full_backup_* tiene prioridad:
- El cliente puede exportar después de las 8 PM
- Asegura que los datos más recientes estén disponibles
- El backup de las 8 PM del día siguiente usa el full_backup si existe

### Zona horaria Argentina:
- El backup se ejecuta a las 20:00 hora Argentina (UTC-3)
- No depende de la zona horaria del servidor
- Maneja correctamente el horario de verano (EDT/EST)