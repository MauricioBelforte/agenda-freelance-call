# Etiqueta horaria de Estados Unidos sin nombre de ciudad

**Fecha:** 2026-12-31 14:09:20

## Código original
- La tabla web anteponía `Nueva York:` a la hora equivalente de cada llamada.
- El reloj de la aplicación de escritorio también mostraba `Nueva York:` aunque ya incluía la abreviatura de zona.
- La tabla web no mostraba explícitamente EST/EDT junto a la hora convertida.

## Código nuevo
- Web: la tabla ahora identifica la conversión como `EE. UU.:` y el formateador incorpora EST o EDT según la fecha del registro.
- Escritorio: el reloj muestra `EE. UU.: HH:MM:SS EST/EDT`; se mantiene la conversión mediante `zoneinfo`.
- Se actualizaron los requisitos, diseños, checklists, planes de prueba y resultados actuales de ambos componentes.

## Verificación
- Chrome: 15/01/2026 a las 12:00 de Argentina produjo `10:00:00 EST`; 15/07/2026 produjo `11:00:00 EDT`.
- Suite web `tests.html`: 20/20 aprobadas.
- Suite Python: 24/24 aprobadas; `compileall` y `node --check js/app.js` correctos.
- No se modificaron registros de llamadas.
