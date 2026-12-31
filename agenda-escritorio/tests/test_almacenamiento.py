import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from almacenamiento import (
    cargar_dia,
    cargar_tarifas,
    exportar_base,
    guardar_dia,
    guardar_tarifas,
    importar_base,
    listar_fechas,
)


class AlmacenamientoTests(unittest.TestCase):
    def setUp(self):
        self.temporal = tempfile.TemporaryDirectory()
        self.carpeta = Path(self.temporal.name)

    def tearDown(self):
        self.temporal.cleanup()

    def test_guardado_y_lectura_atomicos(self):
        dia = {
            "turnos": [],
            "llamadas": [{
                "id": "ll_1",
                "inicio": "10:00:00",
                "fin": "10:02:00",
                "tipo": "audio",
                "comentario": "á",
            }],
        }
        destino = guardar_dia("2026-12-31", dia, self.carpeta)
        self.assertEqual(cargar_dia("2026-12-31", self.carpeta), dia)
        self.assertEqual(listar_fechas(self.carpeta), ["2026-12-31"])
        self.assertEqual(list(self.carpeta.glob("*.tmp")), [])
        self.assertTrue(destino.exists())

    def test_tarifas_se_guardan_y_cargan_permitiendo_cero(self):
        guardadas = guardar_tarifas(
            {"audio": 0, "video": 0.31, "hora": 7.5},
            self.carpeta,
        )
        self.assertEqual(guardadas["audio"], 0)
        self.assertEqual(cargar_tarifas(self.carpeta), guardadas)
        self.assertEqual(list(self.carpeta.glob("*.tmp")), [])

    def test_tarifas_invalidas_no_se_guardan(self):
        with self.assertRaises(ValueError):
            guardar_tarifas({"audio": -0.01, "video": 0.17}, self.carpeta)
        self.assertFalse((self.carpeta / "tarifas.json").exists())

    def test_fallo_al_guardar_tarifas_conserva_configuracion_previa(self):
        previas = guardar_tarifas(
            {"audio": 0.13, "video": 0.17},
            self.carpeta,
        )
        with patch("almacenamiento.os.replace", side_effect=OSError("disco lleno")):
            with self.assertRaises(OSError):
                guardar_tarifas(
                    {"audio": 0.25, "video": 0.35},
                    self.carpeta,
                )
        self.assertEqual(cargar_tarifas(self.carpeta), previas)
        self.assertEqual(list(self.carpeta.glob("*.tmp")), [])

    def test_json_de_tarifas_corrupto_se_informa_y_no_se_sobrescribe(self):
        destino = self.carpeta / "tarifas.json"
        contenido_original = "{ tarifas incompletas"
        destino.write_text(contenido_original, encoding="utf-8")
        with self.assertRaises(ValueError):
            cargar_tarifas(self.carpeta)
        self.assertEqual(destino.read_text(encoding="utf-8"), contenido_original)

    def test_json_corrupto_se_informa_y_no_se_sobrescribe(self):
        destino = self.carpeta / "2026-12-31.json"
        contenido_original = "{ datos incompletos"
        destino.write_text(contenido_original, encoding="utf-8")
        with self.assertRaises(ValueError):
            cargar_dia("2026-12-31", self.carpeta)
        self.assertEqual(destino.read_text(encoding="utf-8"), contenido_original)

    def test_importar_exportar_copia_completa(self):
        dia = {
            "turnos": [],
            "llamadas": [{
                "id": "ll_1",
                "inicio": "10:00:00",
                "fin": "10:02:00",
                "tipo": "audio",
                "comentario": "cliente",
            }],
        }
        guardar_dia("2026-08-01", dia, self.carpeta)
        guardar_tarifas({"audio": 0.20, "video": 0.31}, self.carpeta)
        copia = self.carpeta / "copia.json"
        exportar_base(copia, self.carpeta)

        otra_carpeta = self.carpeta / "importado"
        self.assertEqual(importar_base(copia, otra_carpeta), 1)
        self.assertEqual(cargar_dia("2026-08-01", otra_carpeta), dia)
        self.assertEqual(cargar_tarifas(otra_carpeta)["audio"], 0.20)
        self.assertEqual(cargar_tarifas(otra_carpeta)["video"], 0.31)

    def test_importacion_invalida_no_crea_fichas(self):
        copia = self.carpeta / "invalida.json"
        copia.write_text(json.dumps({"dias": {"no-fecha": {"llamadas": [], "turnos": []}}}))
        with self.assertRaises(ValueError):
            importar_base(copia, self.carpeta / "destino")
        self.assertFalse((self.carpeta / "destino").exists())

    def test_importar_copia_anterior_sin_tarifas_usa_valores_iniciales(self):
        copia = self.carpeta / "copia_anterior.json"
        copia.write_text(json.dumps({"dias": {}}), encoding="utf-8")
        destino = self.carpeta / "importado_anterior"
        self.assertEqual(importar_base(copia, destino), 0)
        self.assertEqual(cargar_tarifas(destino), {
            "audio": 0.13,
            "video": 0.17,
            "hora": 7.5,
        })

    def test_importacion_de_tarifas_invalidas_no_crea_fichas(self):
        copia = self.carpeta / "tarifas_invalidas.json"
        copia.write_text(json.dumps({
            "dias": {"2026-08-01": {"llamadas": [], "turnos": []}},
            "tarifas": {"audio": float("nan"), "video": 0.17},
        }))
        destino = self.carpeta / "destino_tarifas_invalidas"
        with self.assertRaises(ValueError):
            importar_base(copia, destino)
        self.assertFalse(destino.exists())

    def test_fallo_de_reemplazo_conserva_archivo_previo(self):
        dia_previo = {"turnos": [], "llamadas": []}
        destino = guardar_dia("2026-12-31", dia_previo, self.carpeta)
        contenido_previo = destino.read_text(encoding="utf-8")
        with patch("almacenamiento.os.replace", side_effect=OSError("disco lleno")):
            with self.assertRaises(OSError):
                guardar_dia(
                    "2026-12-31",
                    {"turnos": [{"id": "t_1", "inicio": "10:00", "fin": "11:00"}], "llamadas": []},
                    self.carpeta,
                )
        self.assertEqual(destino.read_text(encoding="utf-8"), contenido_previo)
        self.assertEqual(list(self.carpeta.glob("*.tmp")), [])


if __name__ == "__main__":
    unittest.main()
