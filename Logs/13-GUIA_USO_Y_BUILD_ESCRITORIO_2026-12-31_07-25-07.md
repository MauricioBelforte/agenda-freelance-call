# Guía de uso diario y build local de escritorio

**Fecha:** 2026-12-31 07:25:07

## Código original
- La documentación general explicaba por separado el inicio web y el inicio de escritorio, pero no había una guía operativa única que aclarara si los scripts debían ejecutarse diariamente.
- La web guarda primero en `localStorage` y sincroniza las fichas mediante el servidor PowerShell. El servidor debe estar activo para escribir los respaldos JSON y ejecutar la copia diaria programada.
- El ejecutable de escritorio guarda las fichas directamente como JSON junto a sí mismo y no requiere un servidor.
- El cambio previo de interfaz fue solamente CSS de la versión web; no modificó el código Python.

## Código/documentación nuevos
- Se creó `DOCUMENTACION/6-GUIA-DE-USO.md` con los pasos de inicio, guardado, respaldo, cambio de versión y conservación de los datos.
- Se enlazó la guía desde los README y el documento general de ejecución.
- Se agregó el estado de la guía y la regeneración del ejecutable al checklist global.
- Se documentó la build local de escritorio en su plan actual de código y resultados de testing.
- Se regeneró `agenda-escritorio/dist/AgendaFreelance.exe`: 10.915.058 bytes, SHA-256 `2BA45D9187DB7A5E378E89168CECCF21B75DD4B74E1BD581A53141F4F96FA70`. La build local no reemplazó la Release pública `v1.1.0`.

## Verificación
- 22/22 pruebas unitarias de escritorio aprobadas.
- `compileall` completado correctamente.
- PyInstaller 6.22.3 terminó sin errores. Una copia aislada inició; el cierre automatizado por ventana no se pudo confirmar, así que se finalizó el proceso exacto de prueba y se eliminó su directorio temporal.
- Se revisaron los scripts de inicio y guardado web, el endpoint de escritura JSON, la sincronización de pendientes y las funciones de guardado del escritorio.
