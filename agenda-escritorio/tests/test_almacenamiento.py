import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from almacenamiento import (
    cargar_dia,
    exportar_base,
    guardar_dia,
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
        copia = self.carpeta / "copia.json"
        exportar_base(copia, self.carpeta)

        otra_carpeta = self.carpeta / "importado"
        self.assertEqual(importar_base(copia, otra_carpeta), 1)
        self.assertEqual(cargar_dia("2026-08-01", otra_carpeta), dia)

    def test_importacion_invalida_no_crea_fichas(self):
        copia = self.carpeta / "invalida.json"
        copia.write_text(json.dumps({"dias": {"no-fecha": {"llamadas": [], "turnos": []}}}))
        with self.assertRaises(ValueError):
            importar_base(copia, self.carpeta / "destino")
        self.assertFalse((self.carpeta / "destino").exists())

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
