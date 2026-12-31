# Aplicación de escritorio Python - Diseño actual

## Arquitectura propuesta
```text
Tkinter (presentación)
  ├── calculos.py (reglas de negocio puras)
  └── almacenamiento.py (validación y JSON diario atómico)
```

## Persistencia
- Carpeta de datos exclusiva del producto escritorio; un archivo `YYYY-MM-DD.json` por día con `turnos` y `llamadas`.
- Tras cada alta, edición o eliminación, serializar el día a temporal UTF-8 y reemplazar el archivo destino con `os.replace`.
- Si la escritura falla, mostrar error y conservar el archivo anterior; no reportar guardado exitoso.
- Al recibir `WM_DELETE_WINDOW`, intentar guardar el día cargado y destruir la ventana solo tras confirmar el guardado. Si falla, mantenerla abierta para que el usuario pueda reintentar.
- Leer archivos diarios al navegar y calcular resúmenes mensuales sin servicio activo.
- Guardar la configuración en `data/tarifas.json` mediante la misma escritura atómica; las copias JSON incluyen las tarifas y las copias previas sin ese campo reciben los valores iniciales.
- Cargar las tarifas al iniciar, pasarlas a los cálculos diarios y mensuales, y volver a renderizar al guardar cambios desde la ventana de configuración.

## Interfaz y zonas horarias
La ventana presenta la fecha seleccionada, formulario de llamada/turno, lista numerada de llamadas, acciones para editar/borrar, totales y estado del último guardado. Los horarios se almacenan como hora argentina; `zoneinfo`/`tzdata` calcula la hora de Estados Unidos con abreviatura EST/EDT, sin mostrar el nombre de la ciudad.
- El botón de configuración junto al registro en tiempo real edita Audio y Video/Assignment; un cambio no altera la tarifa horaria de turnos.

## Distribución
`ejecutar.bat` inicia Python en desarrollo. `crear_ejecutable.bat` produce una build PyInstaller empaquetada y sin consola. Web y escritorio mantienen carpetas de datos separadas.

## Ventana y tabla de actividades
- El tamaño inicial se calcula desde la resolución disponible y la ventana se centra sin exceder el ancho o alto de pantalla.
- La tabla solicita seis filas como altura base, pero puede crecer con el espacio libre; las barras vertical y horizontal permiten navegar datos que no entren en el área visible.
- El resumen diario/mensual y el estado de guardado quedan debajo de la tabla y visibles en la ventana inicial.
