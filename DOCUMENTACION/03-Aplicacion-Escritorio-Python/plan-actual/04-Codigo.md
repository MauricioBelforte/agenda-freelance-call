# Aplicación de escritorio Python - Código actual

## Estado
Prototipo funcional implementado como producto independiente de la web. Guarda un JSON por día mediante reemplazo atómico; no inicia servidor ni requiere una base de datos residente.

## Archivos
- `app.py`: ventana Tkinter, alta/edición/eliminación, fecha, cálculos y resumen mensual.
- `calculos.py`: minutos cobrados, superposición de turnos, moneda y conversión Argentina/Nueva York.
- `almacenamiento.py`: validación, importación/exportación y persistencia diaria atómica.
- `almacenamiento.py`: también valida, carga, guarda y transfiere `data/tarifas.json`.
- `app.py`: agrega el botón de tarifas y recalcula la vista diaria y mensual con la configuración vigente.
- `app.py`: etiqueta el reloj de Estados Unidos como `EE. UU.: HH:MM:SS EST/EDT`, sin nombre de ciudad.
- `tests/`: suite unitaria para cálculos, persistencia diaria, configuración, compatibilidad de backups y manejo de errores.
- `calculos.py`: valida que las horas de llamadas sean distintas a nivel de segundo, sin impedir duraciones positivas menores a un minuto.
- `requirements.txt`: dependencia `tzdata`.
- `ejecutar.bat`, `crear_ejecutable.bat`: inicio local y empaquetado con PyInstaller.
- `dist/AgendaFreelance.exe`: artefacto de build local; se genera y valida, no se mantiene como fuente versionada.

## Verificación
22/22 pruebas unitarias y `compileall` fueron verificados en Windows para la versión actual. Al cerrar con la X se vuelve a guardar el día; la ventana solo se cierra si el guardado final funciona. El ejecutable `v1.1.0` se construyó como `dist/AgendaFreelance.exe` con PyInstaller. La medición del resumen mensual con 365 fichas indexadas y las 31 del mes cargadas fue de 0,09 s. Con 60 registros sintéticos se confirmó visualmente que la barra alcanza la fila 60 y deja visibles resumen y estado; la aceptación manual completa de formularios y la ubicación definitiva de datos quedan pendientes.

## Distribución
- Release pública actual `v1.1.0`: [Agenda Freelance para Windows](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.1.0).
- Asset publicado: `AgendaFreelance.exe`, 10.916.619 bytes, SHA-256 `85783557D76136ED965F99A31EBCE6C0ABAE79B966F46C88FA1C9FDF080A2F37`; descargado y verificado contra la build validada.
- La build preliminar de tarifas (`v1.1.0`, 10.913.573 bytes, SHA-256 `12C6C3BEC153CC88AC9167DB6FB42C2231AF250EAA47DC6235910DCAF42B40E3`) fue reemplazada por la build publicada.
- Release anterior `v1.0.0`: [Agenda Freelance para Windows](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.0.0).
- El ejecutable no contiene la carpeta `data`; las fichas JSON se crean junto al `.exe` y deben copiarse aparte al migrar de PC.
- Build final: `dist/AgendaFreelance-actualizada.exe`, publicada en GitHub como `AgendaFreelance.exe`. Se generó sin reemplazar el `AgendaFreelance.exe` que permanecía abierto ni incluir datos sintéticos.
- Build local regenerada el 2026-12-31 desde el mismo código Python: `dist/AgendaFreelance.exe`, 10.915.058 bytes, SHA-256 `2BA45D9187DB7A5E378E89168CECCF21B75DD4B74E1BD581A53141F4F96FA70`. La corrección reciente del selector mensual es exclusiva de CSS web y no modifica la app de escritorio; la Release pública `v1.1.0` no fue reemplazada.

## Ajustes de ventana y tabla
- `app.py`, `AgendaApp.__init__`: calcula geometría inicial y tamaño mínimo sin superar la resolución de pantalla.
- `app.py`, `AgendaApp._crear_interfaz`: la tabla dentro de `marco_tabla` usa altura inicial de seis filas, `yscrollcommand`/`xscrollcommand` y barras de desplazamiento en ambos ejes.
- `app.py`, `AgendaApp._renderizar`: carga todas las llamadas; la cantidad visible depende del espacio asignado y no limita los registros renderizados.
- `tests/test_app.py`: verifica el renderizado ordenado de 60 llamadas sintéticas.
