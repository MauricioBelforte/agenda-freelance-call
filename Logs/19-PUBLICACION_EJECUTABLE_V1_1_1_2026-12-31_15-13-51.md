# Publicación del ejecutable actualizado

**Fecha:** 2026-12-31 15:13:51

## Código original
- La Release pública `v1.1.0` contenía un ejecutable anterior a los últimos ajustes de validación y presentación horaria de la aplicación de escritorio.
- La copia local principal del ejecutable estaba abierta en dos procesos, por lo que no se podía sobrescribir de forma segura.

## Código nuevo
- Se generó una build independiente en `agenda-escritorio/dist/staging/AgendaFreelance.exe` con PyInstaller 6.22.3 y Python 3.12.10.
- Se publicó `AgendaFreelance.exe` en la nueva Release `v1.1.1`, asociada al commit `55de5d9`.
- La release se marcó como la versión más reciente. No se incluyeron datos del cliente.

## Verificación
- Suite Python: 24/24 pruebas aprobadas; `compileall` correcto.
- GitHub confirmó el asset en estado `uploaded`, con tamaño de 10.913.745 bytes y SHA-256 `04E910E8CEF8109F4FEF19E4A0F7F4B9651AD48459E31BAA14997BBA85E01D0C`.
- La API pública de releases y la página web confirmaron que `v1.1.1` es la release más reciente.
