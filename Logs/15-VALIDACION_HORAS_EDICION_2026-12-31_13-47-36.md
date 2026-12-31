# Corrección de validación horaria en edición de llamadas

**Fecha:** 2026-12-31 13:47:36

## Código original
- La web y el escritorio comparaban la hora y el minuto, ignorando los segundos, al validar llamadas.
- Por eso `10:15:05` y `10:15:45` se trataban incorrectamente como iguales y no se podían guardar, aunque fueran instantes distintos.

## Código nuevo
- Web: `horasLlamadaIguales` compara la duración real al nivel de segundos; la alta manual y la edición solo rechazan horarios exactamente iguales.
- Escritorio: `validar_intervalo_llamada` aplica el mismo criterio en la alta manual y edición.
- Se aclaró el mensaje de error y se agregaron pruebas para segundos distintos dentro de un mismo minuto y para horarios exactamente iguales.
- Se actualizaron planes, checklist y resultados de testing de los componentes web y escritorio.

## Verificación
- Suite web `tests.html`: 20/20 aprobadas.
- Suite Python: 24/24 aprobadas.
- `python -m compileall -q app.py almacenamiento.py calculos.py tests`: correcto.
- Una llamada de duración positiva menor a un minuto puede guardarse; según la regla vigente, puede calcular cero minutos pagados.
