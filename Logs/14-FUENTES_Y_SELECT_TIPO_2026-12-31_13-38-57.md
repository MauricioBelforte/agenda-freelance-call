# Ajuste tipográfico y contraste del selector manual

**Fecha:** 2026-12-31 13:38:57

## Código original
- `css/app.css` usaba una escala raíz de 125% en escritorio y 112.5% hasta 480 px, lo que agrandaba las fuentes de la interfaz y algunos componentes.
- Las opciones del selector mensual tenían fondo oscuro, pero las opciones del selector Tipo de actividades manuales heredaban fondo transparente.

## Código nuevo
- Se redujo la escala raíz a 115% en escritorio y 105% en móvil.
- Se asignó fondo `hsl(var(--bg-secondary))` y texto `hsl(var(--text-primary))` a las opciones del selector de tipo manual.
- Se actualizaron el diseño, código, checklist, plan y resultados de testing del componente web y la documentación general de tareas y ejecución.

## Verificación
- En Chrome se midieron 320, 360, 480, 600, 768, 1024, 1280 y 1920 px; el documento no excedió el viewport en ninguno.
- Las opciones del selector manual computaron fondo `rgb(27, 23, 38)` y texto `rgb(245, 245, 245)`.
- La validación del navegador solo consultó estilos y dimensiones; no ejecutó acciones para agregar, editar ni eliminar registros.
