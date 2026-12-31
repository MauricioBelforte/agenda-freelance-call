# Aplicación de escritorio Python - Código actual

## Estado
Prototipo funcional implementado como producto independiente de la web. Guarda un JSON por día mediante reemplazo atómico; no inicia servidor ni requiere una base de datos residente.

## Archivos
- `app.py`: ventana Tkinter, alta/edición/eliminación, fecha, cálculos y resumen mensual.
- `calculos.py`: minutos cobrados, superposición de turnos, moneda y conversión Argentina/Nueva York.
- `almacenamiento.py`: validación, importación/exportación y persistencia diaria atómica.
- `tests/`: 14 pruebas unitarias ejecutables con `python -m unittest discover -s tests`.
- `requirements.txt`: dependencia `tzdata`.
- `ejecutar.bat`, `crear_ejecutable.bat`: inicio local y empaquetado con PyInstaller.
- `dist/AgendaFreelance.exe`: artefacto de build local; se genera y valida, no se mantiene como fuente versionada.

## Verificación
14/14 pruebas unitarias y `compileall` fueron verificados en Windows. Al cerrar con la X se vuelve a guardar el día; la ventana solo se cierra si el guardado final funciona. El ejecutable para distribución se construye como `dist/AgendaFreelance.exe` con PyInstaller. La medición del resumen mensual con 365 fichas indexadas y las 31 del mes cargadas fue de 0,09 s. La aceptación manual de formularios y la ubicación definitiva de datos quedan pendientes de validar con el cliente.

## Distribución
- Release pública `v1.0.0`: [Agenda Freelance para Windows](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.0.0).
- Asset publicado: `AgendaFreelance.exe`, 10.911.770 bytes, SHA-256 `712304D2857F5F16A9CB71851E63E1F6D0C351F7710C4E514926971551480D09`.
- El ejecutable no contiene la carpeta `data`; las fichas JSON se crean junto al `.exe` y deben copiarse aparte al migrar de PC.
