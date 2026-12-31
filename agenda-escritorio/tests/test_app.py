import unittest
from unittest.mock import Mock

from app import AgendaApp


class CierreAppTests(unittest.TestCase):
    def test_cerrar_guarda_el_dia_antes_de_destruir_la_ventana(self):
        ventana = Mock()
        ventana._guardar_dia.return_value = True

        AgendaApp._al_cerrar(ventana)

        ventana._guardar_dia.assert_called_once_with()
        ventana.destroy.assert_called_once_with()

    def test_fallo_de_guardado_evita_cerrar_la_ventana(self):
        ventana = Mock()
        ventana._guardar_dia.return_value = False

        AgendaApp._al_cerrar(ventana)

        ventana._guardar_dia.assert_called_once_with()
        ventana.destroy.assert_not_called()


if __name__ == "__main__":
    unittest.main()
