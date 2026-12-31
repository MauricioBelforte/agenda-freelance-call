# Aplicación de escritorio Python - Código actual

## Estado
Prototipo funcional implementado como producto independiente de la web. Guarda un JSON por día mediante reemplazo atómico; no inicia servidor ni requiere una base de datos residente.

## Archivos
- `app.py`: ventana Tkinter, alta/edición/eliminación, fecha, cálculos y resumen mensual.
- `calculos.py`: minutos cobrados, superposición de turnos, moneda y conversión Argentina/Nueva York.
- `almacenamiento.py`: validación, importación/exportación y persistencia diaria atómica.
- `almacenamiento.py`: también valida, carga, guarda y transfiere `data/tarifas.json`.
- `app.py`: agrega el botón de tarifas y recalcula la vista diaria y mensual con la configuración vigente.
- `tests/`: suite unitaria para cálculos, persistencia diaria, configuración, compatibilidad de backups y manejo de errores.
- `requirements.txt`: dependencia `tzdata`.
- `ejecutar.bat`, `crear_ejecutable.bat`: inicio local y empaquetado con PyInstaller.
- `dist/AgendaFreelance.exe`: artefacto de build local; se genera y valida, no se mantiene como fuente versionada.

## Verificación
21/21 pruebas unitarias y `compileall` fueron verificados en Windows para la versión actual. Al cerrar con la X se vuelve a guardar el día; la ventana solo se cierra si el guardado final funciona. El ejecutable `v1.1.0` se construyó como `dist/AgendaFreelance.exe` con PyInstaller. La medición del resumen mensual con 365 fichas indexadas y las 31 del mes cargadas fue de 0,09 s. La aceptación manual de formularios y la ubicación definitiva de datos quedan pendientes de validar con el cliente.

## Distribución
- Release pública `v1.0.0`: [Agenda Freelance para Windows](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.0.0).
- Asset publicado: `AgendaFreelance.exe`, 10.911.770 bytes, SHA-256 `712304D2857F5F16A9CB71851E63E1F6D0C351F7710C4E514926971551480D09`.
- Build local `v1.1.0`: 10.913.573 bytes, SHA-256 `12C6C3BEC153CC88AC9167DB6FB42C2231AF250EAA47DC6235910DCAF42B40E3`; publicación pendiente de confirmación.
- El ejecutable no contiene la carpeta `data`; las fichas JSON se crean junto al `.exe` y deben copiarse aparte al migrar de PC.
