# Componente: Calculadora Freelance - Estructura de Código Vigente

Las horas manuales de turnos y llamadas y los horarios de llamadas mostrados en la tabla usan Argentina como referencia; se genera una presentación adicional de Estados Unidos con la abreviatura EST/EDT, sin nombre de ciudad. Los guardados diarios escriben primero en `localStorage`, esperan y validan el respaldo del servidor y devuelven el resultado para actualizar el indicador de estado. La solicitud remota usa `keepalive` para reducir el riesgo de interrupción al cerrar la página.

Los cambios sin confirmar se rastrean por fecha mediante `pendientesServidor`. Un reintento de inicio o navegación envía primero la copia local y elimina la marca solo cuando el servidor confirma el guardado.

## Archivos Involucrados
- `js/calculadora.js`: Lógica matemática y de negocio (funciones expuestas en `window`).
- `js/db.js`: Capa de datos y persistencia en localStorage (funciones expuestas en `window`).
- `js/app.js`: Controlador de eventos de UI, reloj digital, cronómetro y renderizado.
- `index.html`: Estructura HTML5 de la SPA.
- `index.html`: el selector Tipo del formulario manual usa las etiquetas breves Audio, Video y Assignment, conservando sus valores de categoría.
- `css/app.css`: Estilos premium con glassmorphism y neón.
- `tests.html`: Suite de 20 pruebas automatizadas de cálculo, sincronización, tarifas y validación horaria.
- `js/db.js`: Valida y persiste tarifas no negativas de Audio y Video; conserva el monto por hora y exporta/importa la configuración.
- `index.html` / `js/app.js`: Engranaje y diálogo de tarifas; recalcula el día y el mes al guardar. Las filas se etiquetan para el layout responsive y los comentarios se muestran completos.
- `css/app.css`: Estilos del diálogo de configuración y presentación de actividades como tarjetas en pantallas pequeñas.
- `css/app.css`: `.monthly-header select option` aplica fondo oscuro y texto claro a las opciones del desplegable mensual.
- `css/app.css`: escala tipográfica raíz de 115% en escritorio y 105% hasta 480 px; `.input-group select option` usa fondo oscuro y texto claro en el selector manual de tipo.
- `js/calculadora.js` / `js/app.js`: `horasLlamadaIguales` compara la duración real en segundos; edición y alta manual permiten horas distintas dentro del mismo minuto y rechazan solo igualdad exacta.
- `js/app.js`: `formatearHoraArgentinaYUSA` agrega la abreviatura EST/EDT según la fecha de la llamada; la tabla muestra `EE. UU.` en lugar del nombre de la ciudad.

## Nota Técnica: Scripts Convencionales (No ES Modules)
Se optó por **scripts convencionales** (`<script src="...">`) en vez de ES Modules (`type="module"`) para que la aplicación funcione directamente abierta desde el sistema de archivos (`file://`) sin necesidad de un servidor HTTP local. Las funciones se exponen en `window` para compartir entre archivos.

## Funciones Clave

### `js/calculadora.js`
```javascript
// Conversión de tiempo
function tiempoAMinutos(tiempoStr) { ... }
function minutosATiempo(minutos) { ... }

// Cálculo de minutos cobrados (regla de redondeo especial)
function calcularMinutosLlamada(inicio, fin) { ... }

// Intersección de llamadas con turnos por hora
function calcularMinutosFreelance(inicioLlamada, finLlamada, turnos) { ... }

// Duración real en segundos
function calcularSegundosReales(inicio, fin) { ... }

// Formato legible de duración
function formatearDuracion(segundos) { ... }

// Totales consolidados del día
function calcularTotalesDia(dia, tarifas) { ... }
```

### `js/db.js`
```javascript
function cargarBaseDatos() { ... }
function guardarBaseDatos(db) { ... }
function obtenerDia(fecha) { ... }
function guardarDia(fecha, datosDia) { ... }
function eliminarDia(fecha) { ... }
function obtenerTarifas() { ... }
function guardarTarifas(nuevasTarifas) { ... }
function obtenerResumenMes(anioMes, calcularTotalesDiaFn) { ... }
function exportarDatos() { ... }
function importarDatos(jsonString) { ... }
```

### `js/app.js`
```javascript
// Reloj en tiempo real
function iniciarReloj() { ... }

// Navegación de fechas
function obtenerFechaHoyISO() { ... }
function cambiarDia(offset) { ... }

// Registro en tiempo real de llamadas
function alternarLlamadaEnVivo() { ... }

// Formularios manuales
function agregarLlamadaManual(e) { ... }
function agregarTurnoManual(e) { ... }

// Renderizado de tabla y totales
function cargarDatosDiaActual() { ... }
function renderizarTablaActividades(llamadasDetalle, turnos) { ... }
function eliminarRegistro(id, tipo) { ... }
function editarLlamada(id) { ... }
function guardarEdicionLlamada(id, inicio, fin, comentario) { ... }
function formatearHoraArgentinaYUSA(fecha, hora) { ... }

// Calculadora mensual
function cargarSelectorMeses() { ... }
function cargarResumenMensual() { ... }

// Herramientas de backup
function ejecutarExportarDatos() { ... }
function ejecutarImportarDatos(e) { ... }
function ejecutarReiniciarBaseDatos() { ... }

// Utilidades de UI
function mostrarLoader(text) { ... }
function ocultarLoader() { ... }
function mostrarToast(mensaje, tipo) { ... }
```

## Ajustes responsive recientes
- `css/app.css`: escala tipográfica ajustada a 115% en escritorio y 105% en móvil; espaciado responsive y uso completo del ancho de la ventana.
- `css/app.css`: controles de llamada, resumen financiero, selector mensual y celdas de actividades reorganizados en breakpoints de 480, 600, 1024 y 1200 px.
- `css/app.css`: hasta 1279 px, modalidades en grilla compacta de dos columnas con Assignment en fila propia y acción principal a ancho completo; tipografía y padding de los botones reducidos.
- `css/app.css`: hasta 1050 px, encabezado en dos filas con reloj alineado a la derecha y selector de fecha debajo.
- `index.html` mantiene la sección de actividades de ancho completo y las herramientas de datos al final del flujo.
