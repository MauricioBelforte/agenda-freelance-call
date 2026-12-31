# Publicación de la Release v1.1.0

## Descripción
Se publicó en GitHub la versión `v1.1.0` de Agenda Freelance para Windows con el código y la documentación actualizados.

## Estado anterior
- La Release pública más reciente era `v1.0.0`.
- Los cambios de legibilidad web, adaptación de ventana y tabla de escritorio ya estaban subidos a `main`, pero todavía no había una Release pública `v1.1.0` con el ejecutable actualizado.

## Estado nuevo
- Se publicó la Release [Agenda Freelance v1.1.0](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.1.0).
- La etiqueta `v1.1.0` apunta al commit `0cf9a1df714f8fe45dcc0c97a867a392a1552071`, ya subido a `main`.
- Se adjuntó `AgendaFreelance.exe` (10.916.619 bytes), con SHA-256 `85783557D76136ED965F99A31EBCE6C0ABAE79B966F46C88FA1C9FDF080A2F37`.
- El ejecutable publicado se descargó desde GitHub y su tamaño y SHA-256 coincidieron con la build local validada.

## Verificaciones y pendientes
- Se conservaron los resultados de 22/22 pruebas unitarias Python, `compileall` y revisión web entre 320 y 1920 px.
- Con 60 llamadas sintéticas se verificó que el resumen y el pie permanecen visibles.
- La confirmación manual del desplazamiento hasta la última llamada y la validación integral de formularios Tkinter siguen pendientes.

## Documentación actualizada
- Se registró la publicación en los documentos generales de diseño, tareas y ejecución.
- Se actualizaron el código y los resultados de testing del plan actual del componente de escritorio.
