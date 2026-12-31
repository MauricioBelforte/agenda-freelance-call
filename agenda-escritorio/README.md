# Agenda Freelance para Windows

Versión de escritorio paralela a la aplicación web. No inicia un servidor y guarda cada día en `data\AAAA-MM-DD.json` dentro de la carpeta de la aplicación.

## Ejecución durante el desarrollo

1. Instalar Python 3.12 o posterior.
2. Ejecutar `python -m pip install -r requirements.txt`.
3. Abrir `ejecutar.bat`.

## Pruebas

Desde esta carpeta:

```powershell
python -m unittest discover -s tests -v
```

## Crear el ejecutable Windows

```powershell
python -m pip install -r requirements-build.txt
crear_ejecutable.bat
```

El ejecutable se genera en `dist\AgendaFreelance.exe`; los datos se escriben en la subcarpeta `data` junto al ejecutable. La web y el escritorio mantienen almacenes separados. Usá las opciones JSON para transferir una copia.
