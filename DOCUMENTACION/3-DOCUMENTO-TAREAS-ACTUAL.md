# 3. Documento de Tareas Actual (Checklist Global)

Este checklist detalla el estado actual del desarrollo del proyecto global.

## Fase 1: Especificaciones y Diseño
- [x] Recolectar requerimientos y reglas de redondeo de llamadas
- [x] Recolectar requerimientos de turnos por hora y superposiciones
- [x] Definir arquitectura modular e interfaz premium (SPA)
- [x] Crear documentación de especificaciones y diseño inicial

## Fase 2: Configuración de Documentación de Componente (01-Calculadora-Freelance)
- [x] Crear carpetas `DOCUMENTACION/01-Calculadora-Freelance/plan-inicial/`
- [x] Crear carpetas `DOCUMENTACION/01-Calculadora-Freelance/plan-actual/`
- [x] Inicializar los 7 archivos requeridos en plan-inicial y plan-actual

## Fase 3: Desarrollo de la Lógica y Persistencia
- [x] Implementar algoritmo de minutos cobrados por llamada en `js/calculadora.js`
- [x] Implementar algoritmo de intersección de turnos y llamadas en `js/calculadora.js`
- [x] Implementar persistencia y serialización JSON en `js/db.js`
- [x] Implementar suite de tests en `tests.html` para validar la lógica del negocio

## Fase 4: Desarrollo de la Interfaz y Estilos (Aesthetics Premium)
- [x] Crear hoja de estilos `css/app.css` (Glassmorphism, temas HSL, reloj neón)
- [x] Crear estructura HTML en `index.html` (Reloj interactivo, paneles de control, calculadora mensual)
- [x] Implementar interactividad y eventos de UI en `js/app.js`

## Fase 5: Verificación, Testing y Cierre
- [x] Ejecutar plan de testings y registrar resultados
- [x] Realizar pruebas manuales de superposición y redondeo
- [x] Generar logs de cambios en `Logs/`
- [x] Finalizar y compilar el entregable

## Fase 6: Sistema de Respaldo Automático (Componente 02)
- [x] Analizar problema de localStorage no persistente con file://
- [x] Evaluar alternativas (Python, Node.js, PowerShell, Chrome Extension)
- [x] Diseñar arquitectura de carpetas (exports/ y backups/)
- [x] Definir sistema de prioridad de archivos
- [x] Crear servidor PowerShell (`backup_server.ps1`)
- [x] Implementar API REST (save-day, load-day, all-days, export-full, backup)
- [x] Implementar scheduler de backup automático a las 8 PM (hora Argentina UTC-3)
- [x] Implementar lógica de prioridad de archivos (full_backup > export diario > backup)
- [x] Modificar `js/db.js` para sincronización con servidor
- [x] Modificar `js/app.js` para integración con servidor
- [x] Crear scripts de inicio (iniciar_servidor.vbs, iniciar_agenda.bat)
- [x] Crear script de instalación en inicio de Windows
- [x] Probar endpoints del servidor
- [x] Verificar zona horaria Argentina
- [x] Documentar componente en `DOCUMENTACION/02-Sistema-Respaldo-Automatico/`

## Fase 7: Edición, zonas horarias y guardado automático continuo
- [x] Documentar las especificaciones nuevas en los planes actuales de los componentes 01 y 02
- [x] Numerar las llamadas y permitir editar horas y comentarios
- [x] Interpretar las horas manuales de turnos como hora argentina y mostrar ambas horas en cada llamada
- [x] Confirmar y mostrar el resultado de cada guardado local y sincronización automática
- [x] Reintentar cambios locales pendientes sin reemplazarlos por una copia remota anterior
- [x] Ejecutar y documentar pruebas de edición, conversión horaria, persistencia y regresiones
- [x] Evaluar mantener la web y agregar un producto paralelo de escritorio, sin migración sustitutiva

## Fase 8: Módulo paralelo de escritorio para Windows
- [x] Crear `DOCUMENTACION/03-Aplicacion-Escritorio-Python/` con planes iniciales y actuales
- [x] Crear `agenda-escritorio/` como aplicación Python independiente de la web
- [x] Implementar registro, edición, cálculos y resúmenes con guardado automático en JSON diarios
- [x] Empaquetar y verificar el ejecutable Windows sin servidor ni base de datos residente
- [x] Reintentar el guardado del día al cerrar la ventana y evitar salir si falla
- [x] Documentar pruebas, límites de intercambio de datos y resultados en el componente 03
- [ ] Validar con el cliente la interacción completa de formularios y la ubicación definitiva de los datos

## Fase 9: Correcciones visuales y registro de mejoras
- [x] Crear `DOCUMENTACION/5-BUGS.MD` como backlog de mejoras
- [x] Corregir el desbordamiento del botón “Hoy” en la navegación de fechas
- [x] Estabilizar el fondo gradiente y validar el layout entre 360 y 1280 px
- [x] Ejecutar y documentar las suites web y escritorio

## Fase 10: Robustez del servidor y datos locales
- [x] Hacer compatible la lectura JSON del servidor con Windows PowerShell 5.1
- [x] Probar recuperación desde backup y error JSON explícito cuando no existe copia válida
- [ ] Recuperar la ficha `2026-08-14.json` desde el historial de OneDrive o una copia externa válida

## Fase 11: Publicación del ejecutable Windows
- [x] Publicar la Release `v1.0.0` con `AgendaFreelance.exe` y notas de instalación/datos
- [x] Verificar descarga pública, tamaño y SHA-256 del ejecutable
- [x] Documentar la publicación y mantener visible la validación manual pendiente

## Fase 12: Tarifas configurables y tabla adaptable
- [x] Agregar configuración validada de Audio y Video/Assignment en la versión web
- [x] Persistir tarifas de escritorio en JSON atómico e incluirlas en importación/exportación
- [x] Recalcular automáticamente los resúmenes diarios y mensuales en ambas versiones
- [x] Completar el diseño de tarjetas responsive para actividades y lectura de comentarios
- [x] Ejecutar las suites web y escritorio y generar el ejecutable `v1.1.0`
- [x] Publicar la Release pública `v1.1.0`, adjuntar el ejecutable y verificar tamaño y SHA-256

## Fase 13: Legibilidad y ventana adaptable
- [x] Ampliar fuentes y reducir márgenes de la web en pantallas de escritorio
- [x] Reorganizar controles, resúmenes y actividades para evitar choques en móvil
- [x] Ajustar el tamaño inicial de la ventana Python a la resolución disponible
- [x] Agregar barras de desplazamiento a la tabla de llamadas y conservar visibles el resumen y el pie
- [x] Probar el renderizado con 60 llamadas sintéticas aisladas y documentar el alcance visual verificado
- [x] Generar una build local actualizada sin sobrescribir la instancia en uso
- [x] Confirmar manualmente que el scroll alcanza la última llamada en la aplicación de escritorio con 60 registros sintéticos
- [x] Corregir el contraste del desplegable de meses de la calculadora mensual web

## Fase 14: Guía diaria y persistencia
- [x] Revisar si existe una guía de uso conjunto para la web y el escritorio
- [x] Verificar en el código el guardado web local, su sincronización con el servidor y el guardado directo del escritorio
- [x] Documentar cuándo iniciar el servidor web y que el ejecutable de escritorio no requiere un script diario
- [x] Regenerar y probar el ejecutable de Windows en una carpeta aislada
- [x] Publicar en el repositorio la guía y las actualizaciones documentales

## Fase 15: Ajuste visual de tipografía y selector
- [x] Reducir moderadamente la escala tipográfica en escritorio y móvil tras la revisión del usuario
- [x] Corregir el fondo claro de las opciones del selector Tipo en actividades manuales
- [x] Validar tamaños responsive y contraste de las opciones en Chrome

## Fase 16: Validación precisa de horarios de llamadas
- [x] Permitir guardar llamadas cuyos horarios difieren en segundos aunque compartan el mismo minuto
- [x] Rechazar horarios de inicio y fin exactamente iguales con un mensaje preciso
- [x] Ejecutar las suites web y escritorio y registrar sus resultados

## Fase 17: Ajustes responsive del encabezado y los controles
- [x] Mantener el reloj a la derecha y el selector de fecha en una fila inferior en pantallas de hasta 1050 px
- [x] Compactar las opciones de llamadas en dos columnas y asignar una fila completa a Assignment hasta 1279 px
- [x] Hacer que el botón principal ocupe el ancho disponible sin salir de su tarjeta
- [x] Verificar el layout en Chrome entre 320 y 1440 px y documentar los resultados

## Fase 18: Etiqueta horaria sin nombre de ciudad
- [x] Mostrar las llamadas con la hora de EE. UU. y su abreviatura EST/EDT, sin el prefijo Nueva York
- [x] Aplicar la misma etiqueta breve al reloj de la versión de escritorio
- [x] Verificar conversiones en invierno/verano y ejecutar las suites web y Python

## Fase 19: Etiquetas breves en el selector manual web
- [x] Mostrar Audio, Video y Assignment sin el prefijo «Llamada»
- [x] Conservar los valores internos de las categorías
- [x] Verificar en el navegador las opciones visibles sin modificar registros

## Fase 20: Publicación del ejecutable actualizado
- [x] Generar el ejecutable Windows con la validación horaria vigente
- [x] Publicar `AgendaFreelance.exe` como asset de la Release `v1.1.1`
- [x] Verificar el tamaño y SHA-256 del asset publicado y actualizar la documentación
