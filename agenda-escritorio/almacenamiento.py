from __future__ import annotations

import json
import math
import os
import sys
import tempfile
from datetime import date, time
from pathlib import Path

TARIFAS_INICIALES = {"audio": 0.13, "video": 0.17, "hora": 7.5}
BASE_DIR = (
    Path(sys.executable).resolve().parent
    if getattr(sys, "frozen", False)
    else Path(__file__).resolve().parent
)
DATA_DIR = BASE_DIR / "data"


def validar_fecha(fecha: str) -> str:
    try:
        date.fromisoformat(fecha)
    except (TypeError, ValueError) as error:
        raise ValueError(f"Fecha inválida: {fecha!r}") from error
    return fecha


def validar_dia(datos: object) -> dict:
    if not isinstance(datos, dict):
        raise ValueError("El contenido diario debe ser un objeto JSON.")
    turnos = datos.get("turnos")
    llamadas = datos.get("llamadas")
    if not isinstance(turnos, list) or not isinstance(llamadas, list):
        raise ValueError("La ficha debe contener listas de turnos y llamadas.")
    for nombre, registros in (("turno", turnos), ("llamada", llamadas)):
        for registro in registros:
            if not isinstance(registro, dict):
                raise ValueError(f"Cada {nombre} debe ser un objeto JSON.")
            if not isinstance(registro.get("id"), str):
                raise ValueError(f"Cada {nombre} debe tener un identificador de texto.")
            for campo in ("inicio", "fin"):
                try:
                    time.fromisoformat(registro[campo])
                except (KeyError, TypeError, ValueError) as error:
                    raise ValueError(f"Cada {nombre} debe tener horas válidas.") from error
    return {"turnos": turnos, "llamadas": llamadas}


def validar_tarifas(tarifas: object = None) -> dict:
    if tarifas is None:
        return dict(TARIFAS_INICIALES)
    if not isinstance(tarifas, dict):
        raise ValueError("La configuración de tarifas debe ser un objeto JSON.")

    resultado = dict(TARIFAS_INICIALES)
    for tipo in resultado:
        if tipo not in tarifas:
            continue
        try:
            valor = float(tarifas[tipo])
        except (TypeError, ValueError) as error:
            raise ValueError(f"La tarifa de {tipo} debe ser numérica.") from error
        if isinstance(tarifas[tipo], bool) or not math.isfinite(valor) or valor < 0:
            raise ValueError(f"La tarifa de {tipo} debe ser finita y no negativa.")
        resultado[tipo] = valor
    return resultado


def cargar_tarifas(carpeta: Path = DATA_DIR) -> dict:
    ruta = carpeta / "tarifas.json"
    if not ruta.exists():
        return dict(TARIFAS_INICIALES)
    try:
        with ruta.open("r", encoding="utf-8") as archivo:
            return validar_tarifas(json.load(archivo))
    except (OSError, json.JSONDecodeError, ValueError) as error:
        raise ValueError(f"No se pudo cargar tarifas.json: {error}") from error


def guardar_tarifas(tarifas: object, carpeta: Path = DATA_DIR) -> dict:
    validadas = validar_tarifas(tarifas)
    escribir_json_atomico(carpeta / "tarifas.json", validadas)
    return validadas


def cargar_dia(fecha: str, carpeta: Path = DATA_DIR) -> dict:
    validar_fecha(fecha)
    ruta = carpeta / f"{fecha}.json"
    if not ruta.exists():
        return {"turnos": [], "llamadas": []}

    try:
        with ruta.open("r", encoding="utf-8") as archivo:
            return validar_dia(json.load(archivo))
    except (OSError, json.JSONDecodeError, ValueError) as error:
        raise ValueError(f"No se pudo cargar {ruta.name}: {error}") from error


def escribir_json_atomico(ruta: Path, datos: dict) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    nombre_temporal = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            dir=ruta.parent,
            prefix=f".{ruta.stem}.",
            suffix=".tmp",
            delete=False,
        ) as archivo:
            nombre_temporal = archivo.name
            json.dump(datos, archivo, ensure_ascii=False, indent=2)
            archivo.flush()
            os.fsync(archivo.fileno())
        os.replace(nombre_temporal, ruta)
    except OSError:
        if nombre_temporal and os.path.exists(nombre_temporal):
            os.unlink(nombre_temporal)
        raise


def guardar_dia(fecha: str, datos: dict, carpeta: Path = DATA_DIR) -> Path:
    validar_fecha(fecha)
    dia = validar_dia(datos)
    destino = carpeta / f"{fecha}.json"
    escribir_json_atomico(destino, dia)
    return destino


def listar_fechas(carpeta: Path = DATA_DIR) -> list[str]:
    if not carpeta.exists():
        return []
    fechas = []
    for ruta in carpeta.glob("*.json"):
        try:
            fechas.append(validar_fecha(ruta.stem))
        except ValueError:
            continue
    return sorted(fechas)


def exportar_base(destino: Path, carpeta: Path = DATA_DIR) -> None:
    dias = {fecha: cargar_dia(fecha, carpeta) for fecha in listar_fechas(carpeta)}
    escribir_json_atomico(
        destino,
        {"dias": dias, "tarifas": cargar_tarifas(carpeta)},
    )


def importar_base(origen: Path, carpeta: Path = DATA_DIR) -> int:
    try:
        with origen.open("r", encoding="utf-8") as archivo:
            base = json.load(archivo)
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError(f"No se pudo leer la copia JSON: {error}") from error

    dias = base.get("dias") if isinstance(base, dict) else None
    if not isinstance(dias, dict):
        raise ValueError("La copia debe incluir un objeto 'dias'.")

    tarifas = validar_tarifas(base.get("tarifas"))
    validados = [(validar_fecha(fecha), validar_dia(datos)) for fecha, datos in dias.items()]
    for fecha, datos in validados:
        guardar_dia(fecha, datos, carpeta)
    guardar_tarifas(tarifas, carpeta)
    return len(validados)
