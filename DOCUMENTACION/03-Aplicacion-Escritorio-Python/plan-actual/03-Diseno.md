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
- Leer archivos diarios al navegar y calcular resúmenes mensuales sin servicio activo.

## Interfaz y zonas horarias
La ventana presenta la fecha seleccionada, formulario de llamada/turno, lista numerada de llamadas, acciones para editar/borrar, totales y estado del último guardado. Los horarios se almacenan como hora argentina; `zoneinfo`/`tzdata` calcula el equivalente de Nueva York.

## Distribución
`ejecutar.bat` inicia Python en desarrollo. `crear_ejecutable.bat` produce una build PyInstaller empaquetada y sin consola. Web y escritorio mantienen carpetas de datos separadas.
