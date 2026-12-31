import unittest
from decimal import Decimal

from calculos import (
    calcular_minutos_cobrados,
    calcular_minutos_freelance,
    calcular_segundos_reales,
    calcular_totales_dia,
    formatear_hora_nueva_york,
    validar_intervalo_llamada,
)


class CalculosTests(unittest.TestCase):
    def test_minutos_cobrados_descartan_segundos_finales(self):
        self.assertEqual(calcular_minutos_cobrados("10:23:58", "10:26:56"), 3)

    def test_intervalo_de_llamada_acepta_segundos_distintos_en_el_mismo_minuto(self):
        self.assertIsNone(validar_intervalo_llamada("10:15:05", "10:15:45"))

    def test_intervalo_de_llamada_rechaza_horas_exactamente_iguales(self):
        with self.assertRaisesRegex(ValueError, "exactamente iguales"):
            validar_intervalo_llamada("10:15", "10:15:00")

    def test_llamada_cruza_medianoche(self):
        self.assertEqual(calcular_minutos_cobrados("23:58:30", "00:02:15"), 4)
        self.assertEqual(calcular_segundos_reales("23:58:30", "00:02:15"), 225)

    def test_superposicion_parcial_con_turno(self):
        turnos = [{"inicio": "10:00", "fin": "11:00"}]
        self.assertEqual(calcular_minutos_freelance("10:40", "11:10", turnos), 10)

    def test_llamada_totalmente_cubierta(self):
        turnos = [{"inicio": "10:00", "fin": "11:00"}]
        self.assertEqual(calcular_minutos_freelance("10:15", "10:45", turnos), 0)

    def test_total_diario_audio_y_turno(self):
        dia = {
            "turnos": [{"inicio": "10:00", "fin": "11:00"}],
            "llamadas": [{
                "id": "ll_1",
                "inicio": "11:00:00",
                "fin": "11:10:00",
                "tipo": "audio",
                "comentario": "",
            }],
        }
        self.assertEqual(calcular_totales_dia(dia)["total_dia"], Decimal("8.80"))

    def test_tarifas_configurables_recalculan_audio_video_y_assignment(self):
        dia = {
            "turnos": [],
            "llamadas": [
                {"id": "a", "inicio": "09:00", "fin": "09:10", "tipo": "audio"},
                {"id": "v", "inicio": "10:00", "fin": "10:10", "tipo": "video"},
                {"id": "x", "inicio": "11:00", "fin": "11:10", "tipo": "assignment"},
            ],
        }
        tarifas = {"audio": 0.20, "video": 0.30, "hora": 7.5}
        self.assertEqual(calcular_totales_dia(dia, tarifas)["total_dia"], Decimal("8.00"))

    def test_conversion_est_y_edt(self):
        self.assertEqual(
            formatear_hora_nueva_york("2026-01-10", "10:00:00"),
            "08:00:00 EST",
        )
        self.assertEqual(
            formatear_hora_nueva_york("2026-07-10", "10:00:00"),
            "09:00:00 EDT",
        )

    def test_conversion_cruza_fecha(self):
        self.assertEqual(
            formatear_hora_nueva_york("2026-12-31", "01:00:00"),
            "23:00:00 EST (día anterior)",
        )


if __name__ == "__main__":
    unittest.main()
