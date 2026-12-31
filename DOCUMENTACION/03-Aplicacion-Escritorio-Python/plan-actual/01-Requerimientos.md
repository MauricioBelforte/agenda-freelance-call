# Aplicación de escritorio Python - Requerimientos actuales

## Objetivo
Agregar una alternativa Windows autónoma para el cliente actual, conservando funcional y separada la aplicación web.

## Funciones requeridas
- Alta manual y en tiempo real de llamadas, turnos por hora y comentarios.
- Edición de hora de inicio, hora de fin y comentario; eliminación y numeración de llamadas.
- Cálculos diarios y mensuales conforme a las reglas de negocio web.
- Entradas horarias en Argentina y presentación equivalente de Estados Unidos con EST/EDT, sin mostrar el nombre de una ciudad.
- Guardado automático local por cada modificación y un último guardado al cerrar la ventana; si falla, no cerrar para permitir reintentar.
- Importación/exportación JSON como transferencia manual entre productos.
- Configurar las tarifas por minuto de Audio y Video/Assignment, persistirlas localmente y actualizar los resúmenes diarios y mensuales; Assignment comparte la tarifa de Video.
- Mantener compatibilidad con copias previas sin configuración de tarifas. La tarifa por hora de turnos no se modifica desde el formulario de llamadas.

## Restricciones
- Ejecutar sin servidor web, motor de base de datos o conexión a internet.
- Usar Tkinter y JSON por día como primera opción para un cliente individual y una PC.
- No leer ni modificar el almacén de la web por defecto.
- Empaquetar a ejecutable Windows; validar antes de entregar al cliente.
