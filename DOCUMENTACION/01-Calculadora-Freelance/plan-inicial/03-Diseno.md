# Componente: Calculadora Freelance - Diseño Inicial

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
