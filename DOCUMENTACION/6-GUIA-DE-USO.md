# Guía de uso diario de las dos versiones

La versión web y la aplicación de escritorio son independientes: no comparten datos automáticamente. Elegí una para trabajar y usá la exportación/importación JSON si necesitás pasar la información a la otra.

## Resumen

| Versión | Cómo abrirla | ¿Hay que ejecutar un script cada día? | Dónde guarda |
|---|---|---|---|
| Web | `iniciar_agenda.bat` o `http://localhost:8080/` si el servidor ya inició | Solo si el servidor no se inicia automáticamente con Windows. Se inicia una vez por sesión, no por cada llamada. | En Chrome (`localStorage`) y, cuando el servidor está disponible, en `data\exports\` |
| Escritorio | Abrir `AgendaFreelance.exe` | No. No requiere servidor ni script diario. | En `data\`, junto al ejecutable |

## Versión web

### Inicio normal

1. Después de iniciar Windows, ejecutá `iniciar_agenda.bat`. El script comprueba/inicia el servidor local de respaldo y abre Chrome en `http://localhost:8080/`.
2. Ejecutalo una sola vez por sesión de Windows si el servidor no está iniciado. No hace falta volver a ejecutarlo para cada llamada, edición o turno.
3. Podés cerrar la ventana del script: el servidor permanece ejecutándose en segundo plano hasta que se apague Windows o se cierre el proceso.

### Inicio automático opcional

Ejecutá `instalar_inicio_windows.bat` una sola vez para que el servidor se inicie oculto al iniciar sesión en Windows. Luego abrí Chrome en `http://localhost:8080/`; no es necesario ejecutar ese instalador cada día.

### Guardado y respaldo

- Cada cambio confirmado se guarda primero en el almacenamiento local de Chrome y luego se envía al servidor.
- El estado **“Guardado automáticamente y respaldado”** confirma ambos pasos.
- Si aparece **“Guardado en este navegador; respaldo del servidor pendiente”**, los datos quedaron en Chrome, pero todavía no en el archivo del servidor. Iniciá el servidor y abrí la agenda para que la sincronización pendiente se reintente. No borres los datos del sitio de Chrome mientras haya cambios pendientes.
- El servidor guarda cada día en `data\exports\AAAA-MM-DD.json`. También puede crear una copia diaria en `data\backups\` después de las 20:00, hora argentina, siempre que el servidor esté funcionando y haya datos exportados para ese día.
- El servidor escribe el registro de inicio y errores en `data\server.log`.

Por lo tanto, si apagás la PC todos los días y no configuraste el inicio automático, ejecutá `iniciar_agenda.bat` al volver a iniciar Windows. No hace falta reiniciarlo mientras la PC siga encendida y el indicador confirme el respaldo.

## Aplicación de escritorio para Windows

1. Abrí `AgendaFreelance.exe`. La versión publicada no requiere instalar Python ni iniciar un servidor.
2. Las llamadas y turnos se guardan al confirmarlos; las ediciones y eliminaciones también se guardan automáticamente. Al cerrar con la X, la aplicación vuelve a guardar el día antes de salir.
3. Los datos quedan en la carpeta `data` junto al ejecutable: las fichas diarias son `AAAA-MM-DD.json` y las tarifas están en `tarifas.json`.
4. Conservá el ejecutable y su carpeta `data` juntos. Si movés el ejecutable a otra carpeta sin mover también `data`, la aplicación empezará a usar otra carpeta de datos. Para actualizar el ejecutable, reemplazá solo el `.exe` y conservá la carpeta `data`.

No hay que volver a ejecutar un script para guardar cada día. `agenda-escritorio\ejecutar.bat` es para desarrollo y requiere Python; `crear_ejecutable.bat` sirve para generar el `.exe`, no para el uso diario.

## Cambiar de versión o hacer una copia

- Las dos versiones mantienen carpetas/almacenamientos separados. Abrir ambas no las sincroniza entre sí.
- Para cambiar de una a otra, usá la opción de exportar/importar copia JSON de la aplicación y verificá los datos después de importarlos.
- Para una copia de seguridad manual, copiá la carpeta `data` de la versión que usás. En la web, mantené también Chrome disponible hasta que los cambios pendientes se sincronicen; el almacenamiento del navegador no reemplaza una copia externa.
