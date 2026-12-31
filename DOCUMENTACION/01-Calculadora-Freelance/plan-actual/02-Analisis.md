# Componente: Calculadora Freelance - Análisis Vigente

## Actualización: edición, zona horaria y guardado
- La edición localiza el registro por su ID, conserva tipo e ID y actualiza solo inicio, fin y comentario; el cálculo diario y mensual se deriva de los datos editados.
- Las cadenas almacenadas son hora argentina. Para presentar la hora de Estados Unidos se construye el instante UTC equivalente desde la fecha seleccionada y se formatea con `America/New_York`, mostrando EST/EDT sin el nombre de la ciudad y evitando un offset fijo.
- El autoguardado local es inmediato y la sincronización remota se valida con la respuesta de `/api/save-day`. Un fallo del servidor no debe presentarse como respaldo completo: la interfaz informa que el dato quedó solo en el navegador.
- Los días sin confirmar se registran en `pendientesServidor`; el siguiente inicio o navegación reenvía la copia local antes de leer una versión remota, para que una copia anterior no borre cambios recientes.
- La aplicación web no se migra ni se desactiva: se mantiene junto con un producto Windows paralelo para comparar operación y persistencia sin interrumpir el uso actual.

## Presentación responsive de los controles
- El panel de registro en tiempo real mantiene dos modalidades por fila hasta 1279 px; Assignment ocupa el ancho completo para conservar legible su etiqueta y tarifa.
- El botón principal ocupa una fila completa en ese rango. Reducir tipografía y padding evita que las etiquetas se partan o desborden la tarjeta.
- En el encabezado, el reloj se conserva alineado a la derecha mientras el selector de fecha baja a una segunda fila en pantallas de hasta 1050 px.

## Análisis del Dominio y Reglas de Cálculo

### 1. Regla de Redondeo de Llamadas (Freelance por Minuto)
El usuario detalla:
- Si una llamada dura 2 minutos 58 segundos netos, se paga como 2 minutos (los 58 segundos finales se descartan).
- Pero si la llamada empieza a las 10:23:58, esos 58 segundos transcurridos antes del inicio en ese minuto de reloj sí se le pagan. Esto significa que el minuto 10:23 se cuenta completo.
- *Análisis matemático*:
  - Representemos la llamada de `H1:M1:S1` a `H2:M2:S2`.
  - La duración real es `(H2 - H1) * 3600 + (M2 - M1) * 60 + (S2 - S1)` segundos.
  - Al regalar los segundos iniciales antes de la llamada, es como si la llamada hubiera empezado a las `H1:M1:00`.
  - Duración ajustada = `Duración real + S1` = `(H2 - H1) * 3600 + (M2 - M1) * 60 + S2` segundos.
  - La regla indica que los segundos sobrantes al final de la duración ajustada se redondean hacia abajo. Los segundos sobrantes de la duración ajustada son exactamente `S2`. Al redondearlos hacia abajo a minutos enteros, `S2` se convierte en 0.
  - Minutos a pagar = `Math.floor(Duración ajustada / 60)` = `(H2 - H1) * 60 + (M2 - M1)`.
  - Esto significa que la duración pagada es simplemente la diferencia en minutos entre el minuto de fin y el minuto de inicio.

### 2. Regla de Superposición de Turnos por Hora
El usuario detalla:
- Turnos por hora se pagan a tarifa fija de \$7.50/hora.
- Si una llamada ocurre completamente dentro de un turno por hora, no se paga extra.
- Si una llamada se extiende o empieza fuera del turno por hora, los minutos fuera del turno se pagan a la tarifa freelance correspondiente (Audio: \$0.13/min, Video: \$0.17/min).
- *Análisis del algoritmo*:
  - Convertir el día en una matriz o conjunto de minutos (1440 minutos por día).
  - Marcar cada minuto que caiga dentro de un turno por hora registrado.
  - Para cada llamada, recorrer sus minutos de reloj (desde el minuto de inicio hasta el minuto de fin - 1).
  - Si un minuto de llamada no coincide con ningún minuto marcado como "turno por hora", se añade al contador de "minutos freelance a pagar" para esa llamada.
  - Esto soluciona de forma robusta cualquier tipo de superposición parcial o total.

## Alternativas de Implementación
1. **Librería de fechas (Moment.js / Date-fns)**: Agrega peso y complejidad innecesarios para cálculos locales sencillos de tiempo en formato `HH:MM:SS`.
2. **JavaScript Vanilla (Date y strings)**: Manipulación de objetos `Date` o parsing manual de strings de hora `HH:MM:SS`. Es más eficiente, liviano y no requiere dependencias. Elegimos esta opción por su simplicidad y velocidad de carga.
