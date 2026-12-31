# Componente: Calculadora Freelance - Requerimientos Vigentes

## 1. Problema
El freelance necesita una herramienta confiable para registrar sus horas y llamadas diarias y así calcular con exactitud lo que va a cobrar a fin de mes. Las reglas de cálculo son complejas (redondeo de minutos a favor en el inicio, descarte de segundos al final, y superposición de llamadas freelance con turnos de tarifa fija por hora).

## 2. Objetivos
- Diseñar una interfaz interactiva donde el usuario pueda registrar llamadas en tiempo real o ingresarlas de forma manual.
- Registrar turnos por hora y calcular el pago a una tarifa fija.
- Implementar las reglas de redondeo y superposición para que el cálculo del pago sea 100% correcto.
- Proveer un historial diario para que las hojas anteriores queden guardadas.
- Proveer una calculadora mensual visible y a la mano para calcular el total acumulado en el mes.

## 3. Alcance
- Registro de llamadas: Hora inicio, hora fin, tipo (audio/video/assignment), comentario; edición de inicio, fin y comentario.
- En el formulario manual, el selector Tipo muestra etiquetas breves (Audio, Video y Assignment) sin el prefijo «Llamada»; los valores internos se conservan.
- Registro de turnos: Hora inicio y hora fin ingresadas en horario argentino.
- Numeración de llamadas en la tabla diaria y presentación de cada inicio/fin tanto en hora argentina como en hora de Estados Unidos con abreviatura EST/EDT, sin mostrar el nombre de una ciudad.
- Navegación diaria mediante selector de fecha.
- Persistencia automática en `localStorage` y sincronización con el servidor local de respaldo, con estado visible.
- Herramientas de copia de seguridad (Exportación/Importación en JSON).
- Tarifas configurables de Audio y Video/Assignment, con guardado automático en `localStorage` y respaldo en las copias JSON.
- Recalcular automáticamente los subtotales diarios e históricos mensuales al cambiar una tarifa; Assignment utiliza la tarifa de Video. La tarifa por hora de turnos no se configura aquí.

## 4. Restricciones
- La aplicación debe ser autocontenida (HTML, CSS, JS) para ser portable y liviana.
- El cálculo se realiza en el cliente; la persistencia utiliza `localStorage` y el servidor PowerShell existente como respaldo.
- Debe soportar el redondeo hacia abajo para segundos finales de llamadas, excepto para los segundos iniciales del minuto de inicio, los cuales se consideran cobrados por entero.
- Los datos horarios existentes y nuevos se interpretan como hora de Argentina; la conversión a Estados Unidos contempla EST/EDT.
- Se mantiene la aplicación web y el respaldo en archivos mientras cumplan las necesidades de persistencia; una aplicación Windows nativa queda como alternativa a revaluar con evidencia de fallos.

## 5. Presentación adaptable de controles
- En viewports de hasta 1279 px, las modalidades de llamada deben distribuirse en una grilla compacta de dos columnas; Assignment ocupa una fila completa y el botón Iniciar/Finalizar ocupa todo el ancho disponible.
- Los textos de los controles no deben quebrarse ni desbordar su tarjeta. En viewports de hasta 1050 px, el reloj permanece a la derecha del encabezado y el selector de fecha pasa a una fila inferior.
