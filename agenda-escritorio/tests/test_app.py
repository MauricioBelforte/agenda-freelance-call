from datetime import date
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


class RenderizadoTablaTests(unittest.TestCase):
    def test_renderiza_todas_las_llamadas_con_muchos_registros(self):
        llamadas = []
        for indice in range(60):
            minuto_inicio = 8 * 60 + indice * 6
            minuto_fin = minuto_inicio + 4
            inicio = f"{minuto_inicio // 60:02d}:{minuto_inicio % 60:02d}:00"
            fin = f"{minuto_fin // 60:02d}:{minuto_fin % 60:02d}:00"
            llamadas.append({
                "id": f"prueba_{indice:02d}",
                "inicio": inicio,
                "fin": fin,
                "tipo": ("audio", "video", "assignment")[indice % 3],
                "comentario": f"Llamada de prueba {indice + 1}",
            })

        ventana = AgendaApp.__new__(AgendaApp)
        ventana.tabla = Mock()
        ventana.tabla.get_children.return_value = []
        ventana.dia_actual = {"turnos": [], "llamadas": llamadas}
        ventana.tarifas = {"audio": 0.13, "video": 0.17, "hora": 7.5}
        ventana.fecha_actual = date(2026, 12, 31)
        ventana.resumen_dia_var = Mock()
        ventana._renderizar_resumen_mensual = Mock()

        ventana._renderizar()

        ids_renderizados = [
            llamada.kwargs["iid"]
            for llamada in ventana.tabla.insert.call_args_list
        ]
        self.assertEqual(len(ids_renderizados), 60)
        self.assertEqual(ids_renderizados[0], "llamada:prueba_00")
        self.assertEqual(ids_renderizados[-1], "llamada:prueba_59")


if __name__ == "__main__":
    unittest.main()
