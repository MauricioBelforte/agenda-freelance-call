# Aplicación de escritorio Python - Análisis actual

## Decisión tecnológica
Se recomienda **Tkinter + JSON diario**: Tkinter viene con la distribución oficial de Python para Windows, consume pocos recursos y evita desplegar un backend. Un archivo por fecha es suficiente para el volumen de un solo cliente, se puede respaldar con herramientas normales y no mantiene un servicio residente como PostgreSQL.

Las escrituras se diseñan atómicas usando un temporal en el mismo directorio y `os.replace`; así se reduce el riesgo de truncar la ficha ante cierre abrupto. Los datos son independientes de la versión web y se pueden transferir con JSON.

## Distribución
PyInstaller puede generar un ejecutable autocontenido. Para zonas horarias IANA en Windows se incluye `tzdata`; el costo de esa dependencia es menor que implementar reglas EST/EDT manualmente y potencialmente erróneas.

## Alcance del primer prototipo
El prototipo se implementará en `agenda-escritorio/`. No reemplaza ni migra la web. Aún deben validarse con el cliente la ubicación de datos y el instalador/ejecutable final.
