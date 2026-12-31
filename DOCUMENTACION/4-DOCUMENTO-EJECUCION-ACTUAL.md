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
- `agenda-escritorio/data/tarifas.json` → Tarifas configurables de llamadas de la aplicación de escritorio, guardadas de forma atómica.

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

## Uso diario de ambas versiones
- La guía [6-GUIA-DE-USO.md](6-GUIA-DE-USO.md) explica cómo iniciar cada versión y dónde quedan sus datos.
- Web: `iniciar_agenda.bat` inicia el servidor una vez por sesión de Windows y abre Chrome. Si se instala el inicio automático, el servidor se inicia al iniciar sesión. Cada cambio se guarda primero en `localStorage`; el respaldo JSON requiere que el servidor esté disponible.
- Escritorio: `AgendaFreelance.exe` se abre directamente, sin servidor ni script diario. Guarda las fichas en `data/AAAA-MM-DD.json` junto al ejecutable y tarifas en `data/tarifas.json`.
- Los datos web y de escritorio son independientes; se trasladan mediante importación/exportación JSON.

## Logs de Ejecución Recientes
- **2026-12-31 (etiquetas breves del selector manual web)**: El selector Tipo muestra Audio, Video y Assignment sin «Llamada»; los valores internos no cambian. Verificado en el navegador sin modificar registros.
- **2026-12-31 (etiqueta horaria de Estados Unidos)**: La tabla web y el reloj Python muestran `EE. UU.` y la abreviatura EST/EDT sin nombrar una ciudad. En Chrome se verificó enero (`10:00:00 EST`) y julio (`11:00:00 EDT`); suite web 20/20, suite Python 24/24 y `compileall` correctos.
- **2026-12-31 (ajuste responsive del encabezado y controles)**: En `css/app.css`, se compactaron los botones de llamada hasta 1279 px, con Assignment y la acción principal en filas propias; el encabezado conserva el reloj a la derecha y baja el selector de fecha hasta 1050 px. Chrome validó 16 anchos entre 320 y 1440 px sin texto desbordado ni controles fuera de la tarjeta.
- **2026-12-31 (validación de horas al editar llamadas)**: La comparación ahora considera segundos: permite guardar llamadas de duración positiva menor a un minuto y solo bloquea inicio/fin exactamente iguales. Suites web 20/20 y escritorio 24/24 aprobadas; `compileall` correcto.
- **2026-12-31 (ajuste tipográfico y selector manual)**: escala base reducida a 115% en escritorio y 105% hasta 480 px; se aplicó fondo oscuro/texto claro a las opciones de Tipo. Chrome validó 8 anchos de 320 a 1920 px, sin desbordamiento horizontal del documento y con opciones `rgb(27, 23, 38)` / `rgb(245, 245, 245)`.
- **2026-12-31 (tarifas y responsive)**: suites web 18/18 y escritorio 21/21; flujo UI web aislado recalculó \$2.00 diario y mensual al cambiar Audio a \$0.20; tabla sin desbordamiento entre 360 y 1280 px. La build preliminar de 10.913.573 bytes fue reemplazada por la build publicada en la Release `v1.1.0`, detallada abajo.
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
- Última Release pública: [Agenda Freelance para Windows v1.1.1](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.1.1).
- Asset publicado: `AgendaFreelance.exe`, 10.913.745 bytes, SHA-256 `04E910E8CEF8109F4FEF19E4A0F7F4B9651AD48459E31BAA14997BBA85E01D0C`; GitHub confirmó el tamaño y el digest de la build.
- Los datos no se incluyen en el ejecutable: se guardan en `data` junto a este. Para trasladarlos, copiar esa carpeta; la web y el escritorio conservan almacenes separados.
- Verificación vigente: 24/24 pruebas Python, `compileall`, build de PyInstaller y revisión web entre 320 y 1920 px aprobados. Con 60 llamadas sintéticas se arrastró la barra vertical hasta el final: la fila 60 quedó visible junto con el resumen y el pie. La validación integral de formularios Tkinter y la ubicación definitiva de datos siguen pendientes con el cliente.
- Se incorporaron tarifas configurables de Audio y Video/Assignment para la web y el escritorio en la Release pública `v1.1.0`.

## Logs de Ejecución Recientes
- **2026-12-31 (Release v1.1.1)**: Se publicó el ejecutable Windows actualizado con 24/24 pruebas Python aprobadas. Asset `AgendaFreelance.exe`: 10.913.745 bytes, SHA-256 `04E910E8CEF8109F4FEF19E4A0F7F4B9651AD48459E31BAA14997BBA85E01D0C`.
- **2026-07-29**: Fix en `js/app.js` — Se eliminó la desestructuración de `window` al inicio del script que causaba que el reloj no se iniciara (mostraba `00:00:00`). Ahora el reloj se inicia de forma independiente y se accede a las funciones mediante `window.xxx`.
- No se han registrado errores de compilación.
- **2026-12-31 (legibilidad y tabla de escritorio)**: Web revisada entre 320 y 1920 px; el documento no excedió el viewport. Escritorio: 22/22 pruebas unitarias, `compileall` y build aislada de PyInstaller aprobados. La automatización inicial no confirmó el desplazamiento; una prueba visual aislada posterior arrastró la barra hasta la fila 60 y mantuvo visibles resumen y estado. La build local `agenda-escritorio/dist/AgendaFreelance-actualizada.exe` (10.916.619 bytes; SHA-256 `85783557D76136ED965F99A31EBCE6C0ABAE79B966F46C88FA1C9FDF080A2F37`) se publicó como `AgendaFreelance.exe` en la Release `v1.1.0`.
