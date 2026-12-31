# Publicación de la Release de Windows

**Fecha:** 2026-12-31 04:37:31

## Código original
- El ejecutable de escritorio estaba construido y verificado localmente, pero no había una Release pública ni un asset disponible para descargar.
- La documentación enlazaba al listado de Releases sin registrar versión, tamaño o checksum.
- Seguía pendiente la validación manual integral de los formularios de Tkinter.

## Código nuevo
- Se publicó la Release `v1.0.0`: [Agenda Freelance para Windows](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.0.0).
- Se adjuntó `AgendaFreelance.exe` (10.911.770 bytes). SHA-256: `712304D2857F5F16A9CB71851E63E1F6D0C351F7710C4E514926971551480D09`.
- Las notas aclaran que `data` no está dentro del ejecutable, describen cómo conservar los JSON y mantienen visible que falta la prueba manual integral.
- Se actualizaron las especificaciones, el diseño, la ejecución, el checklist global y los documentos actuales del componente de escritorio.

## Verificación
- La Release quedó pública (`draft: false`) y su endpoint público confirma el tag `v1.0.0` y el asset.
- El tamaño y digest publicados por GitHub coinciden con el ejecutable local validado.
- Pruebas automatizadas del ejecutable: 14/14 aprobadas; la validación manual integral continúa pendiente con el cliente.
