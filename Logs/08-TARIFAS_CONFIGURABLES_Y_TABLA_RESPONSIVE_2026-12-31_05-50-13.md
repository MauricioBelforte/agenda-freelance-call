# Tarifas configurables y tabla responsive

**Fecha:** 2026-12-31 05:50:13

## Código original
- En web, las tarifas se mostraban como importes fijos y `guardarTarifas` reemplazaba cero por los valores iniciales.
- En escritorio, los cálculos aceptaban tarifas, pero la interfaz no ofrecía configuración ni las persistía; las copias JSON exportaban únicamente valores iniciales.
- La tabla web tenía truncamiento de comentarios y el layout responsive no recibía las etiquetas de celda necesarias para renderizar tarjetas.

## Código nuevo
- Se agregó en web un diálogo accesible desde un engranaje para configurar Audio y Video/Assignment. Los valores se validan, se guardan en localStorage y provocan el recálculo diario y mensual; Assignment comparte la tarifa de Video.
- Se agregó persistencia atómica en `data/tarifas.json` para escritorio, con carga inicial, validación y transferencia de tarifas al importar/exportar copias JSON. La interfaz de escritorio permite cambiar las tarifas y vuelve a renderizar los totales.
- Se completó la tabla de ancho completo con etiquetas responsive, comentarios completos y acciones visibles sin scroll horizontal.
- Se actualizaron especificaciones, diseño, checklist, planes de testing, README y resultados; la numeración de logs pasó a 08.

## Validación
- Web: 18/18 pruebas automatizadas aprobadas. También se verificó el rechazo de backups con tarifas inválidas sin reemplazar los datos. Un flujo UI aislado comprobó que una llamada de Audio de 10 minutos pasó a \$2.00 diario y mensual al configurar \$0.20/min, y que la tarifa persistió tras recargar.
- Responsive: probado a 360, 768, 1024 y 1280 px; sin desbordamiento horizontal y con etiquetas en las nueve celdas.
- Escritorio: 21/21 pruebas unitarias, `compileall` y validación de sintaxis Pylance aprobados.
- PyInstaller generó `AgendaFreelance.exe` de 10.913.573 bytes, SHA-256 `12C6C3BEC153CC88AC9167DB6FB42C2231AF250EAA47DC6235910DCAF42B40E3`; el proceso permaneció activo en el smoke test de inicio.
- La ficha previa `2026-08-14.json` continúa ilegible en el servidor; no fue modificada.
- La Release pública `v1.1.0` queda pendiente de confirmación del usuario.
