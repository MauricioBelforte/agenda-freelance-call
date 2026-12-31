# agenda-freelance-call

Agenda para una persona que trabaja atendiendo llamadas. Permite registrar llamadas y turnos, calcular tiempos e ingresos, y mantener los datos automáticamente.

El proyecto ofrece dos versiones independientes:

- **Web:** se ejecuta en el navegador y usa el servidor local de respaldo para guardar y sincronizar archivos.
- **Escritorio para Windows:** aplicación Tkinter que guarda automáticamente archivos JSON diarios, sin servidor residente ni base de datos.

Las tarifas por minuto de Audio y Video/Assignment se pueden configurar en ambas versiones; los cálculos diarios y mensuales se actualizan al guardar. Assignment comparte la tarifa de Video.

El ejecutable de escritorio listo para descargar está disponible en [Releases de GitHub](https://github.com/MauricioBelforte/agenda-freelance-call/releases/latest).

## Iniciar la versión web

Ejecutá `iniciar_agenda.bat` en Windows para iniciar el servidor local y abrir la agenda en el navegador.

## Iniciar la versión de escritorio

Instalá Python 3.12 o posterior, instalá `agenda-escritorio\requirements.txt` y ejecutá `agenda-escritorio\ejecutar.bat`. Las instrucciones de empaquetado están en [agenda-escritorio/README.md](agenda-escritorio/README.md).

Los datos de ambas versiones se almacenan por separado. La transferencia entre ellas se realiza mediante copias JSON.

Para conocer el inicio diario y el guardado de cada versión, consultá la [guía de uso](DOCUMENTACION/6-GUIA-DE-USO.md).
# agenda-freelance-call
