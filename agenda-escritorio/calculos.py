from __future__ import annotations

from datetime import date, datetime, time, timedelta
from decimal import Decimal, ROUND_HALF_UP
from zoneinfo import ZoneInfo

ARGENTINA = ZoneInfo("America/Argentina/Buenos_Aires")
NUEVA_YORK = ZoneInfo("America/New_York")
CENTAVO = Decimal("0.01")


def parsear_hora(valor: str) -> time:
    try:
        return time.fromisoformat(valor)
    except (TypeError, ValueError) as error:
        raise ValueError(f"Hora inválida: {valor!r}") from error


def normalizar_hora(valor: str, incluir_segundos: bool = True) -> str:
    hora = parsear_hora(valor)
    if incluir_segundos:
        return hora.strftime("%H:%M:%S")
    return hora.strftime("%H:%M")


def minutos_reloj(valor: str) -> int:
    hora = parsear_hora(valor)
    return hora.hour * 60 + hora.minute


def calcular_minutos_cobrados(inicio: str, fin: str) -> int:
    return (minutos_reloj(fin) - minutos_reloj(inicio)) % 1440


def calcular_segundos_reales(inicio: str, fin: str) -> int:
    hora_inicio = parsear_hora(inicio)
    hora_fin = parsear_hora(fin)
    segundos_inicio = hora_inicio.hour * 3600 + hora_inicio.minute * 60 + hora_inicio.second
    segundos_fin = hora_fin.hour * 3600 + hora_fin.minute * 60 + hora_fin.second
    return (segundos_fin - segundos_inicio) % 86400


def validar_intervalo_llamada(inicio: str, fin: str) -> None:
    if parsear_hora(inicio) == parsear_hora(fin):
        raise ValueError("La hora de inicio y fin no pueden ser exactamente iguales.")


def calcular_minutos_freelance(
    inicio: str,
    fin: str,
    turnos: list[dict],
) -> int:
    inicio_minuto = minutos_reloj(inicio)
    duracion = calcular_minutos_cobrados(inicio, fin)
    cubiertos: set[int] = set()

    for turno in turnos:
        inicio_turno = minutos_reloj(turno["inicio"])
        duracion_turno = calcular_minutos_cobrados(turno["inicio"], turno["fin"])
        cubiertos.update((inicio_turno + minuto) % 1440 for minuto in range(duracion_turno))

    return sum(
        1
        for minuto in range(duracion)
        if (inicio_minuto + minuto) % 1440 not in cubiertos
    )


def formatear_hora_nueva_york(fecha_argentina: str, hora_argentina: str) -> str:
    dia = date.fromisoformat(fecha_argentina)
    hora = parsear_hora(hora_argentina)
    instante = datetime.combine(dia, hora, tzinfo=ARGENTINA)
    fecha_usa = instante.astimezone(NUEVA_YORK)
    diferencia_dias = (fecha_usa.date() - dia).days
    sufijo = (
        " (día anterior)" if diferencia_dias < 0
        else " (día siguiente)" if diferencia_dias > 0
        else ""
    )
    return f"{fecha_usa:%H:%M:%S} {fecha_usa.tzname()}{sufijo}"


def ahora_argentina() -> datetime:
    return datetime.now(ARGENTINA)


def calcular_totales_dia(
    dia: dict,
    tarifas: dict | None = None,
) -> dict:
    tarifas = tarifas or {"audio": 0.13, "video": 0.17, "hora": 7.5}
    turnos = dia.get("turnos", [])
    llamadas = dia.get("llamadas", [])

    minutos_turnos = sum(
        calcular_minutos_cobrados(turno["inicio"], turno["fin"])
        for turno in turnos
    )
    ingreso_turnos = Decimal(str(tarifas["hora"])) * Decimal(minutos_turnos) / Decimal(60)
    ingreso_llamadas = Decimal("0")
    minutos_cobrados_audio = 0
    minutos_cobrados_video = 0
    minutos_freelance_audio = 0
    minutos_freelance_video = 0
    detalles = []

    for llamada in llamadas:
        minutos_cobrados = calcular_minutos_cobrados(llamada["inicio"], llamada["fin"])
        minutos_freelance = calcular_minutos_freelance(
            llamada["inicio"], llamada["fin"], turnos
        )
        tipo = llamada.get("tipo", "audio")
        tarifa = Decimal(str(tarifas["video" if tipo in ("video", "assignment") else "audio"]))
        subtotal = (tarifa * minutos_freelance).quantize(CENTAVO, rounding=ROUND_HALF_UP)
        ingreso_llamadas += subtotal

        if tipo in ("video", "assignment"):
            minutos_cobrados_video += minutos_cobrados
            minutos_freelance_video += minutos_freelance
        else:
            minutos_cobrados_audio += minutos_cobrados
            minutos_freelance_audio += minutos_freelance

        detalles.append({
            **llamada,
            "minutos_cobrados": minutos_cobrados,
            "minutos_freelance": minutos_freelance,
            "segundos_reales": calcular_segundos_reales(
                llamada["inicio"], llamada["fin"]
            ),
            "subtotal": subtotal,
        })

    ingreso_turnos = ingreso_turnos.quantize(CENTAVO, rounding=ROUND_HALF_UP)
    return {
        "horas_turnos": minutos_turnos / 60,
        "ganancia_turnos": ingreso_turnos,
        "ganancia_llamadas": ingreso_llamadas,
        "total_dia": ingreso_turnos + ingreso_llamadas,
        "total_minutos_cobrados_audio": minutos_cobrados_audio,
        "total_minutos_cobrados_video": minutos_cobrados_video,
        "total_minutos_freelance_audio": minutos_freelance_audio,
        "total_minutos_freelance_video": minutos_freelance_video,
        "llamadas_detalle": detalles,
    }


def formatear_duracion(segundos: int) -> str:
    horas, resto = divmod(max(segundos, 0), 3600)
    minutos, segundos = divmod(resto, 60)
    if horas:
        return f"{horas}h {minutos}m {segundos}s"
    return f"{minutos}m {segundos}s"
