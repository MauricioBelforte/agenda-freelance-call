# Contraste del desplegable mensual web

## Código original
El selector mensual estilaba el control cerrado, pero no las opciones del `<select>`. El menú podía combinar texto claro con el fondo claro/transparente del tema nativo del navegador.

## Código nuevo
En `css/app.css`, `.monthly-header select option` asigna el fondo `hsl(var(--bg-secondary))` y el texto `hsl(var(--text-primary))`.

## Verificación
- Se inspeccionaron las 13 opciones de `#monthly-picker` en Chrome.
- Colores calculados: fondo `rgb(27, 23, 38)`, texto `rgb(245, 245, 245)`.
- Contraste calculado: 16.09:1 (mínimo esperado: 4.5:1).
- No se modificaron registros ni tarifas.
