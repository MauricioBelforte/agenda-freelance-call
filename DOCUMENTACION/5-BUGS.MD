# Bugs y mejoras pendientes

Este archivo centraliza las mejoras reportadas y su estado. Las especificaciones completas y las decisiones se documentan en los planes actuales del componente correspondiente.

## Completadas en la actualización actual
- [x] Corregir el desbordamiento visual del botón “Hoy” fuera del contenedor de navegación.
- [x] Permitir editar las horas y comentarios de llamadas, numerarlas y mostrar horarios de Argentina y Nueva York.
- [x] Guardar automáticamente cada alta/edición y exponer el resultado del respaldo web.
- [x] Conservar y reintentar días locales pendientes sin sobrescribirlos con una respuesta remota anterior.
- [x] Corregir el fondo gradiente y evitar el desbordamiento horizontal al reducir la ventana.
- [x] Aumentar la legibilidad web, aprovechar el ancho disponible y reorganizar las actividades para pantallas pequeñas.
- [x] Adaptar el tamaño inicial de la ventana Python a la pantalla y añadir scroll a la tabla de llamadas.
- [x] Corregir el contraste del fondo de las opciones del desplegable mensual en la versión web.
- [x] Confirmar con 60 registros sintéticos que el scroll de escritorio alcanza la última llamada y conserva visible el resumen.
- [x] Hacer compatible la lectura de fichas JSON con Windows PowerShell 5.1 y dar errores explícitos al fallar la recuperación.
- [x] Corregir el diseño responsive de los controles de llamada: etiquetas compactas sin cortes, Assignment y acción principal en filas propias, y reloj/fecha acomodados en el encabezado.
- [x] Reemplazar el nombre de la ciudad en la hora de llamadas por `EE. UU.` y mostrar la abreviatura EST/EDT correspondiente.
- [x] Simplificar el selector Tipo de actividades manuales web a Audio, Video y Assignment, sin alterar los valores internos.

## Pendientes
- [ ] Recuperar `data/exports/2026-08-14.json`: el archivo no se puede leer desde OneDrive y no se encontró un backup JSON válido. Restaurar desde el historial de versiones de OneDrive o una copia externa; no sobrescribir el original sin verificarla.
- [ ] Validar con el cliente la interacción completa de formularios de escritorio y la ubicación definitiva de sus datos.

## Decisiones registradas
- Aplicaciones web y escritorio coexistirán; la app de escritorio no migra ni sustituye la web.
- Recomendación inicial: Tkinter + archivos JSON por día con escritura atómica; empaquetar con PyInstaller. Para zonas horarias IANA en Windows se incluye `tzdata`.
- Mantener la base de datos liviana y sin procesos residentes. La importación/exportación JSON es el mecanismo inicial para transferir datos entre productos.
- La aplicación Python, su ejecutable y sus 12 pruebas automatizadas ya fueron implementados; la aceptación final de la interfaz queda pendiente de una sesión segura con el cliente.
