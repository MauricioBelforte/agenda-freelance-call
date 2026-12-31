# 2. Documento de Diseño Actual

## Arquitectura de la Aplicación
La aplicación se implementa como una Single Page Application (SPA) modular estructurada con HTML5, CSS3 vanilla (con diseño adaptativo y estética premium) y JavaScript vanilla (ES6+) desacoplado.

### Módulos Principales
1. **Interfaz de Usuario (`index.html` y `js/app.js`)**: Encargada de renderizar la aplicación, manejar los eventos de los botones, controlar el reloj digital en tiempo real y coordinar las actualizaciones visuales del panel financiero y mensual.
2. **Capa de Negocios (`js/calculadora.js`)**: Contiene las funciones puras para:
   - Calcular la duración cobrada de una llamada según la regla de minutos de reloj.
   - Resolver la intersección horaria de turnos y llamadas para determinar los minutos excedentes a pagar.
   - Calcular los totales diarios y mensuales.
3. **Capa de Almacenamiento (`js/db.js`)**: Administra el acceso a `localStorage` para guardar las llamadas, turnos e historial. Implementa la serialización y deserialización de copias de seguridad en formato JSON.
4. **Servidor de Respaldo (`backup_server.ps1`)**: Servidor HTTP PowerShell en puerto 8080 que:
   - Sirve la aplicación web
   - Persiste datos en archivos JSON
   - Crea backups automáticos a las 8 PM (hora Argentina UTC-3)
   - Sincroniza datos entre localStorage y filesystem
   - Lee JSON con los parámetros disponibles en Windows PowerShell 5.1; al no poder leer una ficha, intenta el backup y devuelve HTTP 500 con JSON explicativo si tampoco es válido.

### Registro, zonas horarias y persistencia
- Los horarios de llamadas y turnos se almacenan como horas de reloj de Argentina; la fecha seleccionada se usa para presentar la hora de Estados Unidos con la abreviatura EST/EDT, sin nombrar la ciudad. El cálculo usa `America/New_York` para conservar el offset estacional correcto.
- La tabla asigna un número de orden a cada llamada (no reemplaza su ID) y permite editar inicio, fin y comentario en línea. Cada cambio pasa por el guardado único de `db.js`, actualiza los totales y deja visible si se confirmó en servidor o quedó solo en la caché local.
- `guardarDia` persiste primero en `localStorage` y luego envía el JSON al servidor usando una solicitud de vida extendida (`keepalive`); la respuesta del endpoint se valida antes de informar respaldo exitoso.
- Si falla el respaldo, el día queda en `pendientesServidor` junto con la copia local. Al iniciar o navegar, esa versión se reenvía antes de aceptar la remota, evitando perder cambios no sincronizados.

### Configuración de tarifas
- El panel de llamada en tiempo real presenta un engranaje que abre el formulario de tarifas por minuto de Audio y Video/Assignment. Ambos tipos comparten la tarifa de Video, como en el cálculo existente.
- La capa de datos valida y persiste las tarifas; la interfaz vuelve a calcular el resumen del día y del mes después de cada guardado. Assignment mantiene la compatibilidad con su tarifa previa.
- La web conserva tarifas en `localStorage` y las incluye en importación/exportación JSON. El escritorio guarda `data/tarifas.json` mediante escritura atómica y transfiere la configuración con los backups JSON.
- El monto por hora de los turnos se conserva sin cambios y no se edita desde este formulario.

### Tabla adaptable de actividades
- La tabla ocupa el ancho completo debajo de los paneles de registro y resumen, y las herramientas de datos aparecen al final.
- En viewports de hasta 1200 px, cada actividad se representa como una tarjeta con etiquetas por campo, comentarios completos y acciones visibles, evitando el scroll horizontal.
- El desplegable de meses de la calculadora mensual usa el fondo oscuro del tema y texto claro para mantener el contraste de las opciones.

### Controles de llamada y encabezado responsive
- Hasta 1279 px, los tipos Audio y Video se presentan en dos columnas, Assignment en una fila completa y el botón principal en una fila a ancho completo. Se redujeron el tamaño de fuente y el padding para prevenir texto cortado y desbordes.
- Hasta 1050 px, el reloj queda en el extremo derecho del encabezado y el selector de fecha ocupa la fila inferior.
- El selector Tipo del formulario manual usa las etiquetas breves Audio, Video y Assignment; conserva los valores internos usados por la lógica de la aplicación.

---

## Flujos y Algoritmos Clave

### 1. Algoritmo de Cálculo de Minutos de Llamada
Para calcular los minutos cobrados por una llamada de audio/video:
1. Tomar `inicio` (`H1:M1:S1`) y `fin` (`H2:M2:S2`).
2. Convertir ambas horas a minutos decimales o enteros, ignorando los segundos.
   - `minutos_inicio = H1 * 60 + M1`
   - `minutos_fin = H2 * 60 + M2`
3. La duración cobrada en minutos es:
   - `minutos_cobrados = minutos_fin - minutos_inicio`
4. Este cálculo implementa la regla del usuario:
   - Si la llamada dura 2 min 58 s netos, pero empezó en el segundo 58 (ej. 10:23:58 a 10:26:56), se cobra el minuto 23 completo, el 24 completo y el 25 completo → 3 minutos cobrados.
   - `(10*60 + 26) - (10*60 + 23) = 26 - 23 = 3` minutos.

### 2. Algoritmo de Intersección de Turnos y Minutos Freelance
Dado que el usuario cobra \$7.50 la hora por los turnos, cualquier llamada que caiga en minutos de turno no se cobra de forma independiente.
Para calcular de forma exacta qué minutos se pagan por minuto:
1. Crear un conjunto o mapa de minutos del día ocupados por turnos: `minutos_turno = Set()`.
2. Para cada turno de `inicio` (`HH:MM`) a `fin` (`HH:MM`):
   - Convertir inicio a minutos del día: `m_start = H_in * 60 + M_in`.
   - Convertir fin a minutos del día: `m_end = H_fin * 60 + M_fin`.
   - Añadir todos los minutos en el rango `[m_start, m_end - 1]` al `minutos_turno` set.
3. Para cada llamada de `inicio` (`H1:M1:S1`) a `fin` (`H2:M2:S2`):
   - Los minutos virtuales de la llamada van desde `m_call_start = H1 * 60 + M1` hasta `m_call_end = H2 * 60 + M2 - 1`.
   - Para cada minuto `m` en el rango `[m_call_start, m_call_end]`:
     - Si `minutos_turno.has(m)` → Minuto cubierto por turno (costo \$0 extra).
     - Si no → Minuto freelance a cobrar (sumar al subtotal de la llamada según sea Audio o Video).

### 3. Algoritmo de Prioridad de Archivos
El servidor implementa un sistema de prioridad para determinar qué archivo JSON usar:

**Para carga de datos (load-day):**
1. Verificar `full_backup_*.json` que contenga el día solicitado → si existe, usar ese día
2. Verificar `YYYY-MM-DD.json` → si existe, usar ese
3. Verificar `backups/YYYY-MM-DD.json` → si existe, copiar a exports y usar ese
4. Si no existe ninguno → retornar array vacío

**Para backup automático (8 PM):**
1. Verificar si existe algún `full_backup_*.json` creado después de las 20:00 del día anterior que contenga el día actual
2. Si existe → extraer ese día y usarlo para el backup
3. Si no existe → usar `YYYY-MM-DD.json`
4. Copiar el archivo seleccionado a `backups/YYYY-MM-DD.json`

**Para listado de días (all-days):**
1. Escanear `data/exports/` buscando archivos `YYYY-MM-DD.json`
2. Escanear `data/backups/` buscando archivos `YYYY-MM-DD.json`
3. Ignorar archivos `full_backup_*.json`
4. Retornar lista ordenada de fechas

---

## Diseño Visual (Aesthetics)
- **Tema Oscuro Premium**: Fondo oscuro con gradiente radial sutil (`background: radial-gradient(circle, #1a162b 0%, #0d0b14 100%)`).
- **Glassmorphism**: Contenedores translúcidos con `backdrop-filter: blur(16px)` y bordes semi-transparentes de color blanquecino/neon (`border: 1px solid rgba(255, 255, 255, 0.08)`).
- **Acentos Vibrantes**:
  - Reloj digital: Tipografía monoespaciada de estilo digital retro/futurista con sombra de texto verde esmeralda o cyan brillante.
  - Llamadas de Audio: Cyan neón (`#00f0ff`).
  - Llamadas de Video: Morado/Rosa neón (`#ff007f`).
  - Turnos por Hora: Amarillo/Naranja cálido (`#ffaa00`).
- **Animaciones**: Micro-transiciones al hacer hover en botones, spinners de carga para transiciones de guardado y efectos glow dinámicos al iniciar/detener llamadas en tiempo real.

---

## Arquitectura de Servidor

### Componentes del Servidor PowerShell
1. **HTTP Listener**: Escucha en puerto 8080 para requests HTTP
2. **API REST**: Endpoints para guardar/cargar datos
3. **Scheduler**: Verifica cada request si es hora de backup (20:00 Argentina)
4. **File System Manager**: Gestiona archivos JSON en exports/ y backups/

### Flujo de Sincronización
```
localStorage (caché local)
    ↓ (guardado inmediato)
POST /api/save-day
    ↓
data/exports/YYYY-MM-DD.json
    ↓ (a las 8 PM)
data/backups/YYYY-MM-DD.json
```

El usuario recibe un indicador del guardado: sincronizado con servidor o guardado localmente con respaldo pendiente. La aplicación sigue siendo web local; la migración de plataforma se reevalúa solo si la persistencia local y el respaldo por archivos no cubren las necesidades confirmadas.

## Aplicación paralela de escritorio
- El módulo `03-Aplicacion-Escritorio-Python` mantiene una app de escritorio separada para Windows; no altera ni reemplaza la web.
- Se recomienda Tkinter (incluido con Python) y JSON por día con escritura atómica. Esto evita servidor residente y base de datos administrada, adecuados para un solo usuario local.
- El ejecutable Windows se empaqueta con PyInstaller y se distribuye en [GitHub Releases](https://github.com/MauricioBelforte/agenda-freelance-call/releases/latest); incluye la dependencia de zona horaria `tzdata`, pero no los datos del cliente. Cada producto conserva sus datos y se intercambian mediante copias JSON.
- La Release actual `v1.1.0` publica `AgendaFreelance.exe`; la carpeta `data` debe conservarse junto al ejecutable para mantener las fichas diarias.
- La versión de escritorio mantiene las tarifas en `data/tarifas.json`, las carga al iniciar y las aplica a los resúmenes diario y mensual. La versión funcional `v1.1.0` está publicada en [GitHub Releases](https://github.com/MauricioBelforte/agenda-freelance-call/releases/tag/v1.1.0).

### Zona Horaria
- El servidor usa `Argentina Standard Time` (UTC-3)
- El backup se ejecuta cuando la hora Argentina >= 20:00
- No depende de la zona horaria del sistema

## Ajustes recientes de legibilidad
- En web, la escala tipográfica aumenta en escritorio y se ajusta en móvil; el `main` usa el ancho disponible con 10 px de margen lateral.
- La lista de actividades mantiene su panel de ancho completo y cambia de filas a tarjetas etiquetadas en viewports de hasta 1200 px; en hasta 600 px usa una sola columna.
- En escritorio, la ventana se centra y limita a la resolución disponible. La tabla reserva una altura inicial menor y usa barras vertical y horizontal, dejando espacio para el resumen y el estado.