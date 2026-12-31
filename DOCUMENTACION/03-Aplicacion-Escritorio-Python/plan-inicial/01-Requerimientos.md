# Aplicación de escritorio Python - Requerimientos iniciales

## Problema y objetivo
Ofrecer al único cliente una alternativa de escritorio para Windows que registre su jornada sin iniciar el servidor de la aplicación web, manteniendo ambas aplicaciones disponibles.

## Alcance inicial
- Registrar llamadas manuales y en tiempo real, turnos por hora y comentarios.
- Editar y eliminar registros, enumerar llamadas y calcular ingresos diarios/mensuales con las reglas vigentes.
- Interpretar las horas ingresadas como hora argentina y mostrar el equivalente de Nueva York.
- Guardar automáticamente cada cambio en archivos JSON por día y recuperar el historial al reiniciar.
- Importar/exportar JSON para transferir copias; no sincronizar automáticamente con la aplicación web.

## Restricciones y aceptación
- Windows, un usuario y una computadora.
- Interfaz Python de bajo consumo, sin servidor, PostgreSQL u otro servicio residente.
- Preferir biblioteca estándar y almacenamiento en archivos con escritura resistente a interrupciones.
- La app debe iniciar sin conectividad; crear un ejecutable autónomo es el objetivo de distribución.
- Los cálculos y los cambios deben validarse antes de recomendar el uso al cliente.
