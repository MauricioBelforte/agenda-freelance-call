# Aplicación de escritorio Python - Análisis inicial

## Alternativas
- **Tkinter**: incluido con Python, de bajo consumo y suficiente para una interfaz de uso individual.
- **Qt/PySide**: visualmente flexible, pero suma dependencias y peso sin una necesidad confirmada.
- **Archivos JSON diarios**: no necesitan servicio, son legibles y sencillos de respaldar.
- **Base de datos servidor**: PostgreSQL no resulta apropiado para un único usuario offline porque agrega instalación y un proceso residente.

## Decisión inicial
Probar Tkinter y un archivo `YYYY-MM-DD.json` por día. Escribir cada actualización de forma atómica (archivo temporal y reemplazo) y mantener los datos bajo la carpeta del producto. Usar `zoneinfo` con `tzdata` para las reglas de horario de verano de Nueva York.

Empaquetar con PyInstaller como ejecutable de Windows. La distribución final, ubicación de datos y compatibilidad del ejecutable se validarán en el equipo cliente.

## Relación con la web
Son dos productos paralelos, con almacenes independientes. La importación/exportación JSON permite mover copias manualmente; no hay una base compartida ni un proceso de sincronización.
