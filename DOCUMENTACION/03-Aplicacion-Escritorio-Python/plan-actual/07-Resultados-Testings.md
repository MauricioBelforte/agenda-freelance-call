# Aplicación de escritorio Python - Resultados actuales

## Publicación de la Release `v1.1.0` (2026-12-31)
- Release pública: [Agenda Freelance v1.1.0](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.1.0), basada en el commit `0cf9a1df714f8fe45dcc0c97a867a392a1552071`.
- Asset `AgendaFreelance.exe`: 10.916.619 bytes; SHA-256 `85783557D76136ED965F99A31EBCE6C0ABAE79B966F46C88FA1C9FDF080A2F37`.
- El ejecutable descargado desde GitHub coincidió en tamaño y SHA-256 con la build validada localmente.
- Validación asociada: 22/22 pruebas unitarias, `compileall` y build de PyInstaller aprobados. Una prueba visual aislada con 60 llamadas confirmó que la fila 60 se alcanza con la barra vertical y que resumen y pie siguen visibles (detalle al final de este documento).

## Tarifas configurables y build `v1.1.0` (2026-12-31)
- `python -m unittest discover -s tests -v`: 21/21 pruebas aprobadas, incluyendo persistencia atómica, corrupción de tarifas, cero, rechazo de valores inválidos, importación/exportación y compatibilidad con backups anteriores.
- `python -m compileall -q app.py almacenamiento.py calculos.py tests`: correcto; Pylance no encontró errores de sintaxis en los archivos Python modificados.
- PyInstaller generó `dist/AgendaFreelance.exe`; el proceso permaneció activo durante la comprobación de inicio.
- Ejecutable: 10.913.573 bytes. SHA-256: `12C6C3BEC153CC88AC9167DB6FB42C2231AF250EAA47DC6235910DCAF42B40E3`.
- Esta build preliminar de `v1.1.0` fue reemplazada por la build final publicada, detallada al inicio de este documento.

## Resultado automatizado en Windows
- `python -m unittest discover -s tests -v`: 14/14 pruebas aprobadas, incluyendo el guardado al cerrar y mantener abierta la ventana si falla.
- `python -m compileall -q agenda-escritorio`: correcto.
- PyInstaller generó `dist/AgendaFreelance.exe`; el ejecutable inició y la ventana permaneció activa.
- El cierre con la X ejecuta un último guardado; si falla, conserva la ventana abierta. Ambos casos tienen pruebas unitarias.
- La ventana Tkinter abrió y cerró correctamente. Las capturas revisadas en tamaño normal y maximizado no mostraron solapamientos.
- Resumen mensual con 365 fichas indexadas y 31 del mes cargadas: 0,09 s.
- Prueba adicional leyendo las 365 fichas individualmente: 2,505 s; el criterio vigente mide la consulta mensual, no la lectura total anual.

## Cobertura automatizada
La suite actual de 14 pruebas cubre cálculos de llamadas y turnos, límites/solapamientos, conversión EST/EDT y cambio de fecha, persistencia atómica, corrupción de JSON, importación/exportación y conservación del archivo previo ante fallo de reemplazo. También verifica el guardado final al cerrar la ventana y que esta permanezca abierta si el guardado falla.

## Etiqueta horaria de Estados Unidos (2026-12-31)
- `app.py` presenta el reloj como `EE. UU.: HH:MM:SS EST/EDT`, sin el prefijo `Nueva York:`.
- La suite Python mantiene la validación de EST en invierno y EDT en verano: 24/24 pruebas aprobadas; `compileall` correcto.

## Limitación pendiente
No se completó el ingreso interactivo en los campos de Tkinter mediante la automatización disponible. No se sortearon las restricciones de interacción nativa; la validación manual integral de altas/ediciones y la carpeta definitiva de datos quedan para la sesión con el cliente.

## Verificación de distribución anterior (`v1.0.0`)
- Release pública anterior `v1.0.0`: [Agenda Freelance para Windows](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.0.0).
- GitHub confirma el asset `AgendaFreelance.exe` con tamaño de 10.911.770 bytes y digest SHA-256 `712304d2857f5f16a9cb71851e63e1f6d0c351f7710c4e514926971551480d09`, coincidente con el ejecutable probado.
- Se mantiene la limitación anterior: la publicación no reemplaza la validación manual integral de los formularios ni confirma con el cliente la ubicación definitiva de datos.

## Ventana adaptable y tabla extensa (2026-12-31)
- `python -m unittest discover -s tests -v`: 22/22 pruebas aprobadas; la prueba nueva renderiza las 60 llamadas de una ficha sintética y confirma el orden inicial/final.
- `python -m compileall -q app.py almacenamiento.py calculos.py tests`: correcto. Las geometrías calculadas para 1920x1080, 1366x768, 1024x600 y 720x600 quedaron dentro de sus resoluciones.
- PyInstaller 6.22.3 construyó correctamente un ejecutable de prueba en el directorio temporal de la sesión. La captura visual mostró 11 filas, la barra vertical, el resumen de 60 llamadas y el estado de ficha cargada sin quedar ocultos.
- Se intentó desplazar la tabla con la automatización disponible, pero el contenido no cambió; por ello quedó pendiente una prueba manual posterior. La ficha sintética y el ejecutable de prueba estaban aislados de los datos del cliente.
- Se copió la build validada a `dist/AgendaFreelance-actualizada.exe`: 10.916.619 bytes, SHA-256 `85783557D76136ED965F99A31EBCE6C0ABAE79B966F46C88FA1C9FDF080A2F37`. No se reemplazó la instancia original abierta ni se incluyeron datos sintéticos en la build final.

## Confirmación visual del desplazamiento (2026-12-31)
- Se ejecutó una copia aislada de `AgendaFreelance.exe` con una ficha sintética de 60 llamadas, fuera de la carpeta de datos del cliente.
- La captura inicial mostró las filas 1–12, la barra vertical y el resumen de 60 llamadas.
- Al arrastrar la barra vertical al extremo inferior quedaron visibles las filas 49–60, incluida la llamada 60; el resumen y el estado de ficha cargada permanecieron visibles.
- Se cerró la aplicación, se verificaron las 60 llamadas guardadas en el directorio aislado y se eliminaron ese directorio y la copia de prueba. No se alteraron datos reales.

## Regeneración local del ejecutable y prueba de inicio (2026-12-31)
- `python -m unittest discover -s tests -v`: 22/22 pruebas aprobadas.
- `python -m compileall -q app.py almacenamiento.py calculos.py tests`: correcto.
- `crear_ejecutable.bat` completó PyInstaller 6.22.3 con Python 3.12.10.
- `dist/AgendaFreelance.exe`: 10.915.058 bytes; SHA-256 `2BA45D9187DB7A5E378E89168CECCF21B75DD4B74E1BD581A53141F4F96FA70`.
- Una copia aislada del ejecutable inició. El cierre automatizado por ventana no se pudo confirmar; se finalizó el proceso exacto de prueba y se eliminó su directorio temporal. No se tocaron datos del cliente.
- El cambio CSS del selector mensual solo afecta a la web; el código Python no cambió. Esta build local no reemplaza el asset público de la Release `v1.1.0`.

## Validación de igualdad exacta de horas (2026-12-31)
- `calculos.validar_intervalo_llamada` y sus pruebas se actualizaron para permitir segundos distintos dentro del mismo minuto y rechazar solo instantes iguales.
- `python -m unittest discover -s tests -v`: 24/24 pruebas aprobadas.
- `python -m compileall -q app.py almacenamiento.py calculos.py tests`: correcto.

## Publicación de ejecutable v1.1.1 (2026-12-31)
- Se generó `dist/staging/AgendaFreelance.exe` con PyInstaller 6.22.3 y Python 3.12.10; el ejecutable habitual no se pudo sobrescribir porque había dos instancias en uso.
- GitHub publicó el archivo como asset de la Release `v1.1.1`: 10.913.745 bytes; SHA-256 `04E910E8CEF8109F4FEF19E4A0F7F4B9651AD48459E31BAA14997BBA85E01D0C`.
- La API de GitHub confirmó el estado `uploaded`, el tamaño y el digest SHA-256; la release quedó pública y marcada como la más reciente.
- La suite Python aprobó 24/24 pruebas y `compileall` finalizó correctamente. No se incluyeron datos del cliente en el ejecutable.
