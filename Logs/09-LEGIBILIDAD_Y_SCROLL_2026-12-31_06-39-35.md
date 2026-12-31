# Legibilidad web y tabla desplazable en escritorio

**Fecha:** 2026-12-31 06:39:35

## Código original
- En web, el contenido principal tenía un ancho máximo de 1400 px, márgenes laterales amplios y una escala tipográfica pequeña. Algunos elementos de actividades y resúmenes se apretaban en pantallas angostas.
- En escritorio, la ventana iniciaba con tamaño fijo de 1180x820 px. La tabla pedía 12 filas y no tenía barras de desplazamiento; con muchas llamadas podía ocultar el resumen y el pie.

## Código nuevo
- En `css/app.css`, se amplió la escala tipográfica de escritorio a 125% y se ajustó a 112.5% en móviles de hasta 480 px. El contenido utiliza el ancho disponible con 10 px de margen lateral y los controles, tarjetas y resúmenes se reorganizan para evitar solapamientos.
- En `agenda-escritorio/app.py`, la geometría inicial se calcula según la resolución, la tabla solicita seis filas como altura base y se conectaron barras vertical y horizontal. La tabla conserva todos los registros y el resumen/estado quedan debajo.
- En `agenda-escritorio/tests/test_app.py`, se añadió una prueba con 60 llamadas sintéticas que confirma el renderizado completo y el orden de las filas.
- Se actualizaron los planes actuales de web y escritorio, los cuatro documentos generales y `DOCUMENTACION/5-BUGS.MD`.

## Validación
- Web: comprobación visual/responsive entre 320 y 1920 px; el documento no excedió el viewport y se revisaron actividades, controles y resúmenes móviles.
- Escritorio: `python -m unittest discover -s tests -v` aprobó 22/22 pruebas; `python -m compileall -q app.py almacenamiento.py calculos.py tests` terminó correctamente.
- Las geometrías para 1920x1080, 1366x768, 1024x600 y 720x600 quedaron dentro de sus respectivas pantallas.
- Una build temporal de PyInstaller inició con 60 llamadas sintéticas aisladas. La captura mostró 11 filas, la barra vertical, el resumen de las 60 llamadas y el estado de carga visibles.
- La automatización no confirmó el desplazamiento efectivo hasta la última fila; esa comprobación queda pendiente de una prueba manual. No se modificaron fichas reales.
- Se generó `agenda-escritorio/dist/AgendaFreelance-actualizada.exe` (10.916.619 bytes; SHA-256 `85783557D76136ED965F99A31EBCE6C0ABAE79B966F46C88FA1C9FDF080A2F37`) sin reemplazar la instancia anterior abierta. El ejecutable no se publicó en GitHub.
