# Componente: Calculadora Freelance - Checklist de Tareas Vigente

## Mejora: edición, zona horaria y autoguardado
- [x] Numerar llamadas independientemente de su ID persistente
- [x] Editar hora de inicio, hora de fin y comentario de una llamada existente
- [x] Permitir editar y guardar llamadas con segundos distintos dentro del mismo minuto; rechazar solo horas exactamente iguales
- [x] Mostrar inicio y fin en hora argentina y de Estados Unidos (EST/EDT), sin nombre de ciudad
- [x] Capturar horarios en referencia argentina, incluyendo turnos manuales
- [x] Mostrar el resultado real del guardado local y del respaldo del servidor
- [x] Validar las pruebas nuevas y documentar sus resultados

## Mejora: tarifas y visualización adaptable
- [x] Configurar por separado las tarifas de Audio y Video/Assignment desde el panel en tiempo real
- [x] Persistir tarifas en localStorage e incluirlas en backups JSON
- [x] Recalcular resúmenes diario y mensual al guardar, admitiendo tarifa cero y rechazando valores inválidos
- [x] Completar etiquetas de columnas, comentarios completos y tarjetas responsive sin desbordamiento horizontal
- [x] Ejecutar y documentar pruebas de tarifas y regresión responsive

Este checklist es específico del componente y detalla el avance detallado de las tareas técnicas.

## Tareas de Desarrollo
- [x] Implementar funciones de conversión de tiempo y utilidades en `js/calculadora.js`
- [x] Implementar la regla de minutos de reloj en `js/calculadora.js`
- [x] Implementar el algoritmo de superposición horaria en `js/calculadora.js`
- [x] Desarrollar almacenamiento en `localStorage` en `js/db.js`
- [x] Desarrollar funciones de importación/exportación JSON en `js/db.js`
- [x] Diseñar estilos responsive premium de Glassmorphism en `css/app.css`
- [x] Crear estructura DOM e interfaces interactivas en `index.html`
- [x] Implementar temporizadores de reloj digital e interactividad en `js/app.js`

## Tareas de Pruebas y Testing
- [x] Crear suite de pruebas en `tests.html`
- [x] Escribir casos de prueba para el cálculo de minutos cobrados
- [x] Escribir casos de prueba para turnos superpuestos con llamadas
- [x] Escribir casos de prueba para consolidado diario y mensual
- [x] Ejecutar suite y verificar que el 100% de los tests pasen con éxito
- [x] Registrar resultados en `07-Resultados-Testings.md`

## Legibilidad en escritorio y móvil
- [x] Ajustar la tipografía general en escritorio y móvil tras la revisión visual para evitar que los elementos se vean demasiado grandes
- [x] Evitar desbordamiento horizontal y solapamientos en tarjetas de actividad, controles y resúmenes móviles
- [x] Mantener las actividades a ancho completo y las herramientas de datos al final de la página
- [x] Revisar el layout en viewports de 320 a 1920 px
- [x] Asegurar contraste alto entre el fondo y el texto de las opciones del selector mensual desplegado
- [x] Aplicar fondo oscuro y texto claro al desplegable de tipo de actividad manual

## Controles de llamada y encabezado responsive
- [x] Reducir el tamaño de fuente y el padding de los botones de llamada
- [x] Distribuir Audio y Video en dos columnas y Assignment en una fila completa hasta 1279 px
- [x] Mantener el botón Iniciar/Finalizar a ancho completo y dentro de su tarjeta en pantallas pequeñas
- [x] Alinear el reloj a la derecha y bajar el selector de fecha hasta 1050 px
- [x] Verificar los controles y el encabezado entre 320 y 1440 px

## Etiquetas del selector manual
- [x] Mostrar Audio, Video y Assignment sin el prefijo «Llamada» en el formulario web
- [x] Conservar los valores internos y comprobar las opciones visibles del selector
