# 4. Documento de Ejecución Actual

Este documento contiene las referencias al código de ejecución vigente, logs de compilación y comandos necesarios para levantar y probar la aplicación localmente.

## Estructura de Archivos del Código Fuente
La aplicación se compone de los siguientes archivos en la raíz del proyecto:
- `index.html` → Interfaz principal y estructura SPA.
- `css/app.css` → Estilos, variables CSS y animaciones.
- `js/calculadora.js` → Lógica de cálculo (puro, sin dependencias del DOM).
- `js/db.js` → Gestión de almacenamiento en `localStorage` + sincronización con servidor.
- `js/app.js` → Código controlador de eventos de UI y reloj digital.
- `tests.html` → Suite de pruebas automatizadas para correr directamente en el navegador.
- `backup_server.ps1` → Servidor PowerShell para respaldo automático de datos.
- `iniciar_servidor.vbs` → Script para iniciar servidor en background.
- `iniciar_agenda.bat` → Script para iniciar servidor + abrir Chrome.
- `instalar_inicio_windows.bat` → Script para instalar inicio automático con Windows.
- `agenda-escritorio/` → Aplicación de escritorio paralela en Python/Tkinter, con datos diarios JSON y sin servidor residente.

## Comandos de Ejecución y Servidor Local

### Opción 1: Inicio Rápido (Recomendado)
```batch
# Inicia el servidor PowerShell + abre Chrome automáticamente
iniciar_agenda.bat
```

### Opción 2: Inicio Manual
```batch
# 1. Iniciar servidor en background
start /b powershell -ExecutionPolicy Bypass -WindowStyle Hidden -File backup_server.ps1

# 2. Abrir navegador
start chrome http://localhost:8080
```

### Opción 3: Instalar Inicio Automático con Windows
```batch
# Instala el servidor para que se inicie automáticamente con Windows
instalar_inicio_windows.bat
```

### Opción 4: Desarrollo con Live Server
```bash
# Si se quiere desarrollar con VS Code Live Server
npx http-server ./ -p 8080
```

## Nota Técnica: Ejecución con Servidor Local
Aunque la aplicación es HTML/CSS/JS estático, **se recomienda ejecutarla a través del servidor PowerShell** para:
- Persistencia de datos en archivos JSON (evita pérdida de datos de localStorage)
- Backup automático a las 8 PM (hora Argentina UTC-3)
- Sincronización automática entre navegador y filesystem

El servidor PowerShell (`backup_server.ps1`) levanta un servidor en `http://localhost:8080/` que:
- Sirve la aplicación web estática
- Proporciona API REST para guardar/cargar datos
- Crea backups automáticos en `data/backups/`
- Sincroniza datos entre localStorage y archivos JSON

## Logs de Ejecución Recientes
- **2026-12-31**: Se completó la edición/numeración de llamadas, la presentación Argentina/Nueva York, el autoguardado web con cola de reintentos y la aplicación paralela Tkinter. Se corrigió la lectura JSON del servidor para Windows PowerShell 5.1; suite web 15/15, suite escritorio 12/12, endpoints válidos y recuperación temporal desde backup verificados. La ficha `2026-08-14.json` permanece ilegible y sin backup válido; no se modificó.
- **2026-07-29**: Fix en `js/app.js` — Se eliminó la desestructuración de `window` al inicio del script que causaba que el reloj no se iniciara (mostraba `00:00:00`). Ahora el reloj se inicia de forma independiente y se accede a las funciones mediante `window.xxx`.
- **2026-07-31**: Implementación del Sistema de Respaldo Automático (Componente 02):
  - Se creó `backup_server.ps1` con servidor HTTP en puerto 8080
  - Se implementó API REST para guardar/cargar datos en archivos JSON
  - Se implementó backup automático a las 8 PM (hora Argentina UTC-3)
  - Se implementó sistema de prioridad de archivos (full_backup > export diario > backup)
  - Se modificó `js/db.js` para sincronización automática con servidor
  - Se modificó `js/app.js` para integrar botón "Exportar" con servidor
  - Se crearon scripts de inicio: `iniciar_servidor.vbs`, `iniciar_agenda.bat`, `instalar_inicio_windows.bat`
  - Se documentó el componente en `DOCUMENTACION/02-Sistema-Respaldo-Automatico/`

## Distribución de la aplicación de escritorio
- Release pública: [Agenda Freelance para Windows v1.0.0](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.0.0).
- Asset: `AgendaFreelance.exe` (10.911.770 bytes; SHA-256 `712304D2857F5F16A9CB71851E63E1F6D0C351F7710C4E514926971551480D09`).
- Los datos no se incluyen en el ejecutable: se guardan en `data` junto a este. Para trasladarlos, copiar esa carpeta; la web y el escritorio conservan almacenes separados.
- Pruebas automatizadas: 14/14 aprobadas. La validación manual completa de los formularios y la ubicación definitiva de datos siguen pendientes con el cliente.

## Logs de Ejecución Recientes
- **2026-07-29**: Fix en `js/app.js` — Se eliminó la desestructuración de `window` al inicio del script que causaba que el reloj no se iniciara (mostraba `00:00:00`). Ahora el reloj se inicia de forma independiente y se accede a las funciones mediante `window.xxx`.
- No se han registrado errores de compilación.
