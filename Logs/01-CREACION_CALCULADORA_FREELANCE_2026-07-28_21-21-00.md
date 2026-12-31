# Log 01 - Creación inicial del proyecto Calculadora Freelance

**Fecha:** 2026-07-28 21:21:00
**Agente:** Gemini

## Descripción
Se creó el proyecto completo de la Calculadora Freelance de Horas y Llamadas desde cero, incluyendo toda la estructura de documentación obligatoria y el código funcional de la aplicación.

## Archivos Creados

### Documentación (DOCUMENTACION/)
- `README.md` — Índice y estructura de carpetas de documentación
- `1-DOCUMENTO-DE-ESPECIFICACIONES-ACTUAL.md` — Especificaciones técnicas vigentes
- `2-DOCUMENTO-DISENO-ACTUAL.md` — Diseño de arquitectura y UI
- `3-DOCUMENTO-TAREAS-ACTUAL.md` — Checklist global de tareas
- `4-DOCUMENTO-EJECUCION-ACTUAL.md` — Código de ejecución vigente y comandos
- `01-Calculadora-Freelance/plan-inicial/` — 7 archivos de documentación inicial (01 a 07)
- `01-Calculadora-Freelance/plan-actual/` — 7 archivos de documentación vigente (01 a 07)

### Código Fuente
- `index.html` — Estructura HTML5 de la SPA con paneles glassmorphism, reloj en tiempo real, formularios de registro y calculadora mensual
- `css/app.css` — Estilos CSS premium (dark mode, glassmorphism, neón, animaciones, tipografía Outfit + Share Tech Mono)
- `js/calculadora.js` — Lógica de negocio pura: cálculo de minutos de reloj, intersección con turnos por hora, totales diarios
- `js/db.js` — Capa de persistencia en localStorage: CRUD de días, turnos, llamadas, exportación/importación JSON
- `js/app.js` — Controlador de UI: reloj digital en tiempo real, cronómetro de llamadas activas, formularios manuales, calculadora mensual, herramientas de backup

### Testing
- `tests.html` — Suite de 12 pruebas unitarias automatizadas para la lógica de negocio

## Código Original
No existía código previo. Proyecto creado desde cero.

## Decisiones Técnicas
- Se optó por scripts convencionales (`<script src>`) en lugar de ES Modules (`type="module"`) para evitar restricciones de CORS cuando el archivo se abre directamente desde el sistema de archivos (protocolo `file://`), garantizando que funcione sin necesidad de un servidor HTTP local.
- Las funciones de lógica y persistencia se exponen en `window` para acceso global entre archivos.
- El cálculo de minutos cobrados usa la fórmula `(M_fin - M_inicio)` ignorando los segundos, lo que implementa correctamente la regla de redondeo del usuario (segundos iniciales a favor, segundos finales descartados).
