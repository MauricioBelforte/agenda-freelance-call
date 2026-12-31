# Componente: Calculadora Freelance - Estructura de Código Inicial

## Archivos Involucrados
- `js/calculadora.js`: Contiene la lógica matemática y de negocio.
- `js/db.js`: Contiene la capa de datos.
- `js/app.js`: Coordina los eventos y el DOM.

## Funciones Clave y Firmas de Código

### `js/calculadora.js`
```javascript
/**
 * Convierte un string de tiempo "HH:MM:SS" o "HH:MM" a minutos del día.
 * @param {string} tiempoStr 
 * @param {boolean} ignorarSegundos Si es true, ignora los segundos en el cálculo.
 * @returns {number} Minutos desde el inicio del día (0 a 1439).
 */
export function tiempoAMinutos(tiempoStr, ignorarSegundos = false) { ... }

/**
 * Calcula la duración cobrada de una llamada en minutos.
 * @param {string} inicio "HH:MM:SS"
 * @param {string} fin "HH:MM:SS"
 * @returns {number} Minutos cobrados (redondeados a favor en el inicio, descarte al final).
 */
export function calcularMinutosLlamada(inicio, fin) { ... }

/**
 * Determina cuántos minutos de una llamada caen fuera de los turnos de guardia.
 * @param {Llamada} llamada 
 * @param {Turno[]} turnos 
 * @returns {number} Minutos pagados de forma freelance.
 */
export function calcularMinutosFreelanceFueraDeTurno(llamada, turnos) { ... }

/**
 * Calcula el total del día desglosado.
 * @param {DiaTrabajo} dia 
 * @returns {object} { totalLlamadas, totalHoras, subtotalLlamadas, subtotalHoras, totalDia }
 */
export function calcularTotalesDia(dia) { ... }
```

### `js/db.js`
```javascript
export function obtenerDia(fecha) { ... }
export function guardarDia(fecha, datosDia) { ... }
export function obtenerMesConsolidado(mesAnio) { ... }
export function exportarDatosJSON() { ... }
export function importarDatosJSON(jsonString) { ... }
```
