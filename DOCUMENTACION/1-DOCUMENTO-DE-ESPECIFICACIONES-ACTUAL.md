# 1. Documento de Especificaciones Actual

## Objetivos del Sistema
Desarrollar una aplicación web interactiva local de control de tiempo y cálculo de ingresos mensuales para el trabajo freelance, permitiendo el registro ágil de llamadas (por minuto) y turnos de trabajo (por hora) en tiempo real o de forma manual, y manteniendo un historial diario y mensual detallado.

## Reglas de Negocio y Fórmulas de Pago

### 1. Tarifas y Modalidades
El sistema soporta dos modalidades de trabajo concurrentes o combinadas en un mismo día:
- **Pago por minuto (Llamadas)**:
  - **Llamada de Audio**: \$0.13 por minuto inicialmente, configurable.
  - **Llamada de Video y Assignment**: \$0.17 por minuto inicialmente, configurable y compartida entre ambos tipos.
- **Pago por hora (Turnos)**:
  - **Turno de Guardia**: \$7.50 por hora trabajada (se tenga o no llamadas).
- Los cambios de tarifas de llamadas se guardan automáticamente y recalculan los subtotales diarios y los totales mensuales, incluidos los registros históricos. La tarifa por hora de turnos no se modifica desde esta configuración.

### 2. Regla Especial de Redondeo para Llamadas (Minutos de Reloj)
Para llamadas independientes cobradas por minuto:
- Los segundos acumulados al final de la duración total de la llamada se redondean hacia abajo (ej. llamada de 2 min 58 s netos se computa como 2 minutos cobrados).
- **Excepción en el inicio**: Si la llamada comienza en cualquier segundo `ss` de un minuto (ej. `10:23:58`), el minuto de inicio (el minuto `23` en este caso) se considera cobrado al 100%. Es decir, el tiempo transcurrido en el minuto de inicio antes del comienzo de la llamada (`ss` segundos) se le regala al freelancer.
- **Fórmula de cálculo deducida**: Para una llamada que empieza en `H1:M1:S1` y termina en `H2:M2:S2`:
  $$\text{Minutos Cobrados} = (H2 - H1) \times 60 + (M2 - M1)$$
  *Ejemplo*: Inicio `10:23:58` y fin `10:26:56`.
  Duración real: 2 min 58 s.
  Diferencia en minutos de reloj: $26 - 23 = 3$ minutos.
  Se pagan exactamente 3 minutos.

### 3. Regla de Superposición de Turnos por Hora y Llamadas
- Los turnos por hora garantizan un pago de \$7.50/hora. Cualquier llamada que ocurra **totalmente dentro** de un turno por hora no se paga extra.
- Si una llamada se extiende o empieza **fuera** de un turno por hora, la porción de la llamada que queda fuera del turno se paga de acuerdo a la tarifa de llamada por minuto (\$0.13/min o \$0.17/min).
  *Ejemplo*: Turno de 10:00 a 11:00. Llamada de Audio de 10:40 a 11:10.
  - 10:40 a 11:00 (20 min) cae dentro del turno por hora $\rightarrow$ Cobrado dentro de la tarifa fija de \$7.50.
  - 11:00 a 11:10 (10 min) cae fuera del turno por hora $\rightarrow$ Cobrado freelance: $10 \text{ min} \times \$0.13/\text{min} = \$1.30$.
  - Ingreso total de ese bloque: \$7.50 (turno) + \$1.30 (llamada excedente) = \$8.80.

## Requerimientos Funcionales
1. **Reloj Digital en Tiempo Real**: Un reloj visualizado en la interfaz con horas, minutos y segundos actualizándose de forma continua.
2. **Registro de Llamadas**:
   - Selector del tipo de llamada (Audio / Video).
   - Botón de control dinámico ("Iniciar Llamada" / "Finalizar Llamada") para capturar marcas de tiempo exactas usando el reloj en tiempo real.
   - Formulario de entrada manual de llamada (ingresar Hora Inicio, Hora Fin y Comentario).
   - Tabla de llamadas del día con ID, tipo, hora de inicio, hora de fin, duración real, duración pagada y comentarios.
3. **Registro de Turnos por Hora**:
   - Formulario rápido para agregar turnos (Hora Inicio, Hora Fin).
   - Cálculo automático de ingresos por turno (horas transcurridas $\times$ \$7.50).
4. **Calculadora Mensual**:
   - Panel de resumen del mes en curso o seleccionado.
   - Historial diario que muestra las ganancias acumuladas día a día en un mes.
   - Estadísticas de horas por turno, minutos de audio/video y ganancias totales del mes.
5. **Persistencia e Historial**:
   - Todo se almacena localmente en el navegador a través de `localStorage`.
   - Selector de fecha para navegar por hojas diarias anteriores (crear hoja nueva, ver guardadas).
   - Herramientas de copia de seguridad: Exportar datos a JSON e importar desde un archivo JSON.
   - Cada alta o edición se guarda automáticamente en `localStorage` y se sincroniza con el servidor local de respaldo; el estado del guardado debe ser visible.
6. **Respaldo Automático**:
   - Servidor PowerShell local en puerto 8080 para persistencia en archivos JSON.
   - Backup automático a las 8 PM (hora Argentina UTC-3).
   - Sincronización automática entre localStorage y servidor.
   - Prioridad de archivos: `full_backup_*` > `YYYY-MM-DD.json` > `backups/YYYY-MM-DD.json`.
   - Compatibilidad con Windows PowerShell 5.1 al leer JSON; ante una ficha ilegible se usa un backup válido y, si no existe, se informa un error JSON explícito sin reemplazar la ficha.
   - Los días cuyo respaldo falle quedan marcados en localStorage y se reenvían al iniciar o navegar; una respuesta remota antigua no puede reemplazar cambios locales pendientes.
7. **Inicio Automático**:
   - El servidor se inicia automáticamente con Windows.
   - Acceso mediante favorito en Chrome (`http://localhost:8080`).
8. **Edición y numeración de llamadas**:
   - Permitir editar las horas de inicio y fin y el comentario de llamadas existentes, sin alterar su tipo ni su identificador.
   - Mostrar las llamadas numeradas en la tabla diaria; las acciones de editar y eliminar deben conservarse.
9. **Zona horaria de carga y visualización**:
   - Las horas ingresadas manualmente para turnos se interpretan como hora de Argentina.
   - Mostrar en cada llamada la hora de Argentina y su equivalente de Estados Unidos (zona `America/New_York`, contemplando EST/EDT) sin mostrar el nombre de una ciudad.
   - Las horas persistidas se normalizan a hora argentina para que cálculos, turnos y llamadas compartan la misma referencia.
10. **Configuración de tarifas**:
   - Permitir cambiar la tarifa por minuto de Audio y de Video/Assignment desde ambas aplicaciones.
   - Aceptar tarifas numéricas no negativas, incluido cero; rechazar valores inválidos sin perder la configuración anterior.
   - Persistir las tarifas en `localStorage` en web y en `data/tarifas.json` en escritorio; incluirlas en las copias JSON de importación/exportación.
   - Recalcular inmediatamente el día y el mes al guardar una nueva tarifa. La tarifa de turnos por hora queda fuera de esta configuración.

## Presentación adaptable
- La versión web debe ampliar la tipografía general y aprovechar el ancho disponible en escritorio, con márgenes laterales reducidos.
- Las actividades del día deben ocupar el ancho completo; en pantallas pequeñas se presentan como tarjetas con campos legibles, acciones accesibles y sin desbordamiento horizontal.
- En el formulario web de actividades manuales, el selector Tipo muestra las etiquetas breves Audio, Video y Assignment, sin el prefijo «Llamada».
- Los controles de llamada se deben compactar en pantallas de hasta 1279 px: Audio/Video en dos columnas, Assignment en una fila propia y la acción principal a ancho completo; sin texto recortado ni desbordes.
- En pantallas de hasta 1050 px, el reloj debe permanecer a la derecha del encabezado y el selector de fecha debe pasar a una fila inferior.
- La aplicación de escritorio debe calcular su tamaño inicial según la resolución, mantener visibles el resumen y el estado de guardado, y permitir recorrer tablas con muchas llamadas mediante scroll.

## Decisiones de plataforma
- La vista de doble horario satisface el mínimo solicitado. No se requiere un ajuste adicional hasta que se confirme otra regla de visualización.
- La aplicación web actual se conserva como producto funcional y no se reemplaza.
- Se agrega en paralelo una aplicación de escritorio Windows en Python, orientada al único cliente y a ejecutar sin un servidor web diario. Ambas aplicaciones guardan sus propios JSON diarios y se mantienen independientes; se podrá transferir información mediante importación/exportación JSON.
- La primera implementación de escritorio prioriza Tkinter, archivos JSON y escritura atómica. No se utilizará PostgreSQL ni un servicio de base de datos residente.
- El ejecutable autónomo de escritorio para Windows se publicó como `v1.0.0` en [Releases de GitHub](https://github.com/MauricioBelforte/agenda-freelance-call/releases/latest). Los JSON diarios no están incluidos en el ejecutable y se guardan en `data` junto a este.
- La validación manual integral y la ubicación definitiva de datos siguen pendientes de confirmar con el cliente.