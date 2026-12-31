# Aplicación de escritorio Python - Código inicial

## Ubicación prevista
- `agenda-escritorio/app.py`
- `agenda-escritorio/calculos.py`
- `agenda-escritorio/almacenamiento.py`
- `agenda-escritorio/tests/`
- `agenda-escritorio/requirements.txt`
- Script de ejecución y script de empaquetado Windows.

## Convenciones
- Python 3.12 inicialmente; `tkinter`, `json`, `datetime`, `pathlib`, `tempfile` y `os.replace`.
- `tzdata` suministra los datos IANA requeridos en Windows; PyInstaller debe incluirlos en el ejecutable.
- Datos de escritorio separados de `data/` de la aplicación web.
