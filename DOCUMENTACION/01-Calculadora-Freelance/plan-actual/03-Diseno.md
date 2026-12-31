# Componente: Calculadora Freelance - Diseño Vigente

## Edición, numeración y presentación horaria
- El ID estable identifica la llamada durante la edición; el número visible es únicamente la posición de la llamada ordenada en el día.
- La acción Editar cambia inline los valores de inicio, fin y comentario; Guardar valida y persiste, y Cancelar descarta el borrador. Solo se rechaza que inicio y fin sean exactamente iguales; horarios con segundos distintos dentro del mismo minuto son válidos aunque cobren cero minutos.
- Las horas siguen almacenadas como `HH:MM[:SS]` en hora argentina. La tabla muestra la hora de Argentina y la de Estados Unidos con la abreviatura EST/EDT, sin nombrar la ciudad, incluyendo el posible cambio de fecha.
- Los formularios manuales especifican explícitamente que sus horas corresponden a Argentina.
- El selector Tipo de la llamada manual presenta las opciones «Audio», «Video» y «Assignment»; sus valores internos (`audio`, `video`, `assignment`) no cambian.
- Los días con cambios aún no respaldados se marcan en localStorage y se reenvían al iniciar o navegar; mientras sigan pendientes, la interfaz nunca los reemplaza con la copia remota.

## Configuración de tarifas y tabla responsive
- El panel de llamada en tiempo real incluye un engranaje para editar Audio y Video/Assignment por minuto; se mantienen los valores iniciales de \$0.13 y \$0.17.
- `db.js` valida los importes, permite cero y conserva la tarifa horaria existente. Al guardar, `app.js` actualiza las etiquetas y vuelve a renderizar el día y el resumen mensual con las tarifas vigentes.
- Las tarifas se guardan en localStorage y se incluyen en importación/exportación JSON para mantener la configuración al transferir un backup.
- La tabla de actividades ocupa el ancho completo; en pantallas de hasta 1200 px cada fila se presenta como una tarjeta etiquetada, con comentarios sin truncar y sin scroll horizontal.
- Las opciones de los selectores de tipo de actividad y mes usan fondo oscuro del tema y texto claro para conservar el contraste al desplegarse.

## Arquitectura de Componentes
La calculadora de ingresos está estructurada en los siguientes módulos lógicos:

```mermaid
graph TD
    A[UI - app.js] --> B[Cálculo - calculadora.js]
    A --> C[Almacenamiento - db.js]
    B --> D[Reglas de Redondeo y Turnos]
    C --> E[localStorage]
```

## Flujo del Proceso de Registro en Tiempo Real
1. El usuario selecciona el tipo de llamada (Audio o Video).
2. Presiona "Iniciar Llamada". Se captura la hora actual en formato `HH:MM:SS` (ej. `10:23:58`) y se guarda en el estado local de la llamada activa. Se inicia un cronómetro visual.
3. El usuario interactúa. Al finalizar, presiona "Finalizar Llamada". Se captura la hora actual (ej. `10:26:56`).
4. Se abre un diálogo o formulario rápido para agregar un comentario opcional.
5. Al guardar, se procesan los datos con la lógica de `calculadora.js` para determinar:
   - Duración real de la llamada.
   - Duración cobrada en minutos de reloj (3 minutos).
   - Minutos que caen fuera de algún turno por hora del día.
   - Costo de la llamada.
6. Se guarda el registro en el día actual en `db.js`.
7. Se actualiza el panel financiero del día y el resumen mensual.

## Modelo de Datos

### Estructura de un Día
```typescript
interface DiaTrabajo {
  turnos: Turno[];
  llamadas: Llamada[];
}

interface Turno {
  id: string;
  inicio: string; // Formato "HH:MM"
  fin: string;    // Formato "HH:MM"
}

interface Llamada {
  id: string;
  inicio: string; // Formato "HH:MM:SS"
  fin: string;    // Formato "HH:MM:SS"
  tipo: 'audio' | 'video';
  comentario: string;
}
```

## Legibilidad y layout responsive
- En escritorio la escala base es 115% y en viewports de hasta 480 px se ajusta a 105%, reducida tras la revisión visual; el contenedor principal aprovecha el ancho disponible con 10 px de margen lateral.
- La sección de actividades ocupa todo el ancho y las herramientas de datos permanecen al final de la página.
- Hasta 1200 px, las actividades se muestran como tarjetas con etiquetas; hasta 600 px cada tarjeta pasa a una columna con valores y acciones acomodados para evitar solapamientos.
- En viewports de hasta 1279 px, el selector de modalidades usa dos columnas, Assignment ocupa una fila completa y el botón de llamada usa todo el ancho del panel; se redujeron el tamaño de fuente y el padding para evitar quiebres y desbordes.
- En viewports de hasta 1050 px, el encabezado conserva el reloj a la derecha y pasa el selector de fecha a una segunda fila.
