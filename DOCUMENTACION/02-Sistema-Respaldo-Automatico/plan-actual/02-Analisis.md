# Componente: Sistema de Respaldo Automático - Análisis (Plan Actual)

## Evaluación de persistencia y plataforma
- El registro ya se guarda localmente al momento de cada modificación y el servidor PowerShell guarda un JSON diario. El flujo se refuerza validando la respuesta de `/api/save-day` y mostrando el estado real para no confundir una falla de red con un respaldo completado.
- Si el servidor no confirma el guardado, `pendientesServidor` conserva la fecha para reintentar la copia local al inicio o al navegar. La versión remota no se aplica mientras haya cambios pendientes.
- `localStorage` es persistente entre sesiones normales del navegador, pero puede perderse si el perfil se limpia o se usa navegación privada; el servidor local es la segunda copia automática. `keepalive` reduce, pero no elimina, la posibilidad de interrupción del envío al cerrar la pestaña.
- La aplicación web y el servidor local se conservan. Se agrega una app Windows independiente como alternativa paralela, sin reemplazar la web ni sincronizar automáticamente ambos almacenes en esta etapa.

## Análisis del Dominio
El problema principal es que `localStorage` del navegador no es persistente cuando se abren archivos con `file://`. Los navegadores pueden borrar los datos al cerrar.

## Alternativas Evaluadas
1. **Python HTTP Server**: Descartado porque el cliente no tiene Python instalado.
2. **Node.js Server**: Descartado porque el cliente no tiene Node.js instalado.
3. **PowerShell HTTP Server**: Elegido porque PowerShell viene incluido en Windows.
4. **Chrome Extension**: Descartado por complejidad.
5. **File System Access API**: Descartado porque no funciona con `file://`.

## Decisión
Usar **PowerShell** con `System.Net.HttpListener` para crear un servidor HTTP local.

## Arquitectura de Archivos

### Carpetas de Datos:
- **`data/exports/`**: 
  - `YYYY-MM-DD.json` → datos diarios (usados por el calendario)
  - `full_backup_YYYY-MM-DD.json` → export completo del botón "Exportar"
  
- **`data/backups/`**:
  - `YYYY-MM-DD.json` → respaldo automático de las 8 PM

### Prioridad de Lectura (Calendario):
1. `full_backup_*.json` que contenga el día solicitado
2. `YYYY-MM-DD.json` (archivo diario)
3. `backups/YYYY-MM-DD.json` (solo para recuperación)

### Prioridad de Escritura (Backup Automático 8 PM):
- Si existe un `full_backup_*.json` creado después de las 20:00 del día anterior y que contenga el día actual → usar ese
- Si no → usar el archivo diario `YYYY-MM-DD.json`

## Ventajas
- No requiere instalación de software adicional
- PowerShell está disponible en todos los Windows modernos
- El servidor puede correr en background sin ventana visible
- El respaldo de las 8 PM funciona sin navegador abierto
- Zona horaria de Argentina (UTC-3) aplicada correctamente