from __future__ import annotations

import tkinter as tk
import uuid
from datetime import date, datetime, timedelta
from decimal import Decimal
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

import almacenamiento
import calculos


class AgendaApp(tk.Tk):
    def __init__(self) -> None:
        super().__init__()
        self.title("Agenda Freelance - Escritorio")
        ancho_pantalla = self.winfo_screenwidth()
        alto_pantalla = self.winfo_screenheight()
        ancho_ventana = min(1440, max(1, ancho_pantalla - 40))
        alto_ventana = min(900, max(1, alto_pantalla - 80))
        x = max(0, (ancho_pantalla - ancho_ventana) // 2)
        y = max(0, (alto_pantalla - alto_ventana) // 2)
        self.geometry(f"{ancho_ventana}x{alto_ventana}+{x}+{y}")
        self.minsize(min(980, ancho_ventana), min(680, alto_ventana))

        self.fecha_actual = calculos.ahora_argentina().date()
        self.dia_actual = {"turnos": [], "llamadas": []}
        self.tarifas = dict(almacenamiento.TARIFAS_INICIALES)
        self.ficha_cargada = False
        self.llamada_en_curso: datetime | None = None

        self.fecha_var = tk.StringVar(value=self.fecha_actual.isoformat())
        self.reloj_arg_var = tk.StringVar()
        self.reloj_usa_var = tk.StringVar()
        self.estado_var = tk.StringVar(value="Los cambios se guardan automáticamente.")
        self.estado_guardado: ttk.Label
        self._crear_interfaz()
        try:
            self.tarifas = almacenamiento.cargar_tarifas()
        except (OSError, ValueError) as error:
            self._mostrar_error(f"No se pudo cargar la configuración de tarifas: {error}")
        self._cargar_dia()
        self._actualizar_relojes()
        self.protocol("WM_DELETE_WINDOW", self._al_cerrar)

    def _crear_interfaz(self) -> None:
        contenedor = ttk.Frame(self, padding=12)
        contenedor.pack(fill="both", expand=True)

        encabezado = ttk.Frame(contenedor)
        encabezado.pack(fill="x", pady=(0, 10))
        ttk.Label(encabezado, text="Agenda Freelance", font=("Segoe UI", 18, "bold")).pack(side="left")
        ttk.Label(encabezado, textvariable=self.reloj_arg_var).pack(side="right", padx=(12, 0))
        ttk.Label(encabezado, textvariable=self.reloj_usa_var).pack(side="right")

        navegacion = ttk.Frame(contenedor)
        navegacion.pack(fill="x", pady=(0, 10))
        self.dia_anterior_button = ttk.Button(
            navegacion, text="‹", width=3, command=lambda: self._mover_dia(-1)
        )
        self.dia_anterior_button.pack(side="left")
        self.fecha_entry = ttk.Entry(navegacion, width=13, textvariable=self.fecha_var)
        self.fecha_entry.pack(side="left", padx=5)
        self.fecha_entry.bind("<Return>", lambda _evento: self._cambiar_fecha())
        ttk.Button(navegacion, text="Cargar fecha", command=self._cambiar_fecha).pack(side="left")
        self.hoy_button = ttk.Button(navegacion, text="Hoy", command=self._ir_a_hoy)
        self.hoy_button.pack(side="left", padx=5)
        self.dia_siguiente_button = ttk.Button(
            navegacion, text="›", width=3, command=lambda: self._mover_dia(1)
        )
        self.dia_siguiente_button.pack(side="left")

        formularios = ttk.Frame(contenedor)
        formularios.pack(fill="x")
        llamadas = ttk.LabelFrame(formularios, text="Llamada manual (hora Argentina)", padding=8)
        llamadas.pack(side="left", fill="both", expand=True, padx=(0, 5))
        self.tipo_llamada = tk.StringVar(value="audio")
        self.inicio_llamada = tk.StringVar()
        self.fin_llamada = tk.StringVar()
        self.comentario_llamada = tk.StringVar()
        tipo_grupo = ttk.Frame(llamadas)
        tipo_grupo.grid(row=0, column=0, sticky="ew", padx=(0, 6))
        ttk.Label(tipo_grupo, text="Tipo").pack(anchor="w")
        ttk.Combobox(
            tipo_grupo,
            textvariable=self.tipo_llamada,
            values=("audio", "video", "assignment"),
            state="readonly",
            width=12,
        ).pack(fill="x")
        self._campo(llamadas, "Inicio HH:MM:SS", self.inicio_llamada, 0, 1)
        self._campo(llamadas, "Fin HH:MM:SS", self.fin_llamada, 0, 2)
        self._campo(llamadas, "Comentario", self.comentario_llamada, 0, 3)
        ttk.Button(llamadas, text="Agregar llamada", command=self._agregar_llamada).grid(
            row=0, column=4, padx=(6, 0), sticky="ew"
        )
        llamadas.columnconfigure(3, weight=1)

        turnos = ttk.LabelFrame(formularios, text="Turno (hora Argentina)", padding=8)
        turnos.pack(side="left", fill="both", expand=True, padx=(5, 0))
        self.inicio_turno = tk.StringVar()
        self.fin_turno = tk.StringVar()
        self._campo(turnos, "Inicio HH:MM", self.inicio_turno, 0, 0)
        self._campo(turnos, "Fin HH:MM", self.fin_turno, 0, 1)
        ttk.Button(turnos, text="Agregar turno", command=self._agregar_turno).grid(
            row=0, column=2, padx=(6, 0), sticky="ew"
        )
        turnos.columnconfigure(1, weight=1)

        tiempo_real = ttk.LabelFrame(contenedor, text="Llamada en tiempo real", padding=8)
        tiempo_real.pack(fill="x", pady=10)
        self.tipo_tiempo_real = tk.StringVar(value="audio")
        self.comentario_tiempo_real = tk.StringVar()
        self.tipo_tiempo_real_combo = ttk.Combobox(
            tiempo_real,
            textvariable=self.tipo_tiempo_real,
            values=("audio", "video", "assignment"),
            state="readonly",
            width=14,
        )
        self.tipo_tiempo_real_combo.pack(side="left")
        ttk.Entry(tiempo_real, textvariable=self.comentario_tiempo_real).pack(
            side="left", fill="x", expand=True, padx=8
        )
        self.boton_tiempo_real = ttk.Button(
            tiempo_real, text="Iniciar llamada", command=self._alternar_tiempo_real
        )
        self.boton_tiempo_real.pack(side="right")
        ttk.Button(
            tiempo_real, text="⚙ Tarifas", command=self._configurar_tarifas
        ).pack(side="right", padx=(0, 6))

        barra_acciones = ttk.Frame(contenedor)
        barra_acciones.pack(fill="x", pady=(0, 5))
        ttk.Button(barra_acciones, text="Editar llamada seleccionada", command=self._editar_seleccionada).pack(side="left")
        ttk.Button(barra_acciones, text="Eliminar seleccionada", command=self._eliminar_seleccionada).pack(side="left", padx=5)
        ttk.Button(barra_acciones, text="Exportar copia JSON", command=self._exportar).pack(side="right")
        ttk.Button(barra_acciones, text="Importar copia JSON", command=self._importar).pack(side="right", padx=5)

        columnas = ("numero", "actividad", "inicio", "fin", "real", "pagada", "comentario", "subtotal")
        titulos = {
            "numero": "N.º",
            "actividad": "Actividad",
            "inicio": "Inicio (ARG / NY)",
            "fin": "Fin (ARG / NY)",
            "real": "Duración real",
            "pagada": "Duración pagada",
            "comentario": "Comentario",
            "subtotal": "Subtotal",
        }
        anchos = {
            "numero": 45,
            "actividad": 130,
            "inicio": 190,
            "fin": 190,
            "real": 105,
            "pagada": 115,
            "comentario": 240,
            "subtotal": 90,
        }
        marco_tabla = ttk.Frame(contenedor)
        marco_tabla.pack(fill="both", expand=True)
        self.tabla = ttk.Treeview(
            marco_tabla,
            columns=columnas,
            show="headings",
            height=6,
        )
        for columna in columnas:
            self.tabla.heading(columna, text=titulos[columna])
            self.tabla.column(columna, width=anchos[columna], anchor="w")

        barra_vertical = ttk.Scrollbar(
            marco_tabla,
            orient="vertical",
            command=self.tabla.yview,
        )
        barra_horizontal = ttk.Scrollbar(
            marco_tabla,
            orient="horizontal",
            command=self.tabla.xview,
        )
        self.tabla.configure(
            yscrollcommand=barra_vertical.set,
            xscrollcommand=barra_horizontal.set,
        )
        self.tabla.grid(row=0, column=0, sticky="nsew")
        barra_vertical.grid(row=0, column=1, sticky="ns")
        barra_horizontal.grid(row=1, column=0, sticky="ew")
        marco_tabla.columnconfigure(0, weight=1)
        marco_tabla.rowconfigure(0, weight=1)

        resumen = ttk.LabelFrame(contenedor, text="Resumen", padding=8)
        resumen.pack(fill="x", pady=10)
        self.resumen_dia_var = tk.StringVar()
        self.resumen_mes_var = tk.StringVar()
        ttk.Label(resumen, textvariable=self.resumen_dia_var).pack(anchor="w")
        ttk.Label(resumen, textvariable=self.resumen_mes_var).pack(anchor="w")

        estado = ttk.Frame(contenedor)
        estado.pack(fill="x")
        self.estado_guardado = ttk.Label(estado, textvariable=self.estado_var)
        self.estado_guardado.pack(side="left", fill="x", expand=True)
        self.reintentar_button = ttk.Button(estado, text="Reintentar guardado", command=self._reintentar_guardado)
        self.reintentar_button.pack(side="right")
        self.reintentar_button.pack_forget()

    @staticmethod
    def _campo(
        padre: ttk.Frame,
        etiqueta: str,
        variable: tk.StringVar,
        fila: int,
        columna: int,
    ) -> None:
        grupo = ttk.Frame(padre)
        grupo.grid(row=0, column=columna, sticky="ew", padx=(0, 6))
        ttk.Label(grupo, text=etiqueta).pack(anchor="w")
        ttk.Entry(grupo, textvariable=variable).pack(fill="x")

    def _actualizar_relojes(self) -> None:
        ahora = calculos.ahora_argentina()
        nueva_york = ahora.astimezone(calculos.NUEVA_YORK)
        self.reloj_arg_var.set(f"Argentina: {ahora:%H:%M:%S}")
        self.reloj_usa_var.set(f"Nueva York: {nueva_york:%H:%M:%S %Z}")
        self.after(1000, self._actualizar_relojes)

    def _cargar_dia(self) -> bool:
        self.ficha_cargada = False
        try:
            self.dia_actual = almacenamiento.cargar_dia(self.fecha_actual.isoformat())
        except ValueError as error:
            self._mostrar_error(str(error))
            return False
        self.ficha_cargada = True
        self._renderizar()
        self.estado_var.set(f"Ficha {self.fecha_actual.isoformat()} cargada.")
        return True

    def _cambiar_fecha(self) -> None:
        try:
            nueva_fecha = date.fromisoformat(self.fecha_var.get().strip())
        except ValueError:
            self._mostrar_error("Ingresá una fecha válida con formato AAAA-MM-DD.")
            self.fecha_var.set(self.fecha_actual.isoformat())
            return
        if nueva_fecha == self.fecha_actual:
            return
        self.fecha_actual = nueva_fecha
        self._cargar_dia()

    def _mover_dia(self, dias: int) -> None:
        self.fecha_actual += timedelta(days=dias)
        self.fecha_var.set(self.fecha_actual.isoformat())
        self._cargar_dia()

    def _ir_a_hoy(self) -> None:
        self.fecha_actual = calculos.ahora_argentina().date()
        self.fecha_var.set(self.fecha_actual.isoformat())
        self._cargar_dia()

    def _guardar_dia(self) -> bool:
        if not self.ficha_cargada:
            self.estado_var.set("No se puede guardar: la ficha del día no se cargó correctamente.")
            self.estado_guardado.configure(foreground="#b42318")
            return False
        try:
            almacenamiento.guardar_dia(self.fecha_actual.isoformat(), self.dia_actual)
        except (OSError, ValueError) as error:
            self.estado_var.set(f"Error al guardar: {error}")
            self.estado_guardado.configure(foreground="#b42318")
            self.reintentar_button.pack(side="right")
            messagebox.showerror("Error de guardado", str(error), parent=self)
            return False
        self.estado_var.set(f"Guardado automáticamente en {self.fecha_actual.isoformat()}.")
        self.estado_guardado.configure(foreground="#16794b")
        self.reintentar_button.pack_forget()
        return True

    def _al_cerrar(self) -> None:
        if self._guardar_dia():
            self.destroy()

    def _reintentar_guardado(self) -> None:
        if self._guardar_dia():
            self._renderizar()

    def _mostrar_error(self, mensaje: str) -> None:
        self.estado_var.set(mensaje)
        self.estado_guardado.configure(foreground="#b42318")
        messagebox.showerror("Agenda Freelance", mensaje, parent=self)

    def _configurar_tarifas(self) -> None:
        dialogo = tk.Toplevel(self)
        dialogo.title("Configurar tarifas de llamadas")
        dialogo.transient(self)
        dialogo.resizable(False, False)
        dialogo.grab_set()

        marco = ttk.Frame(dialogo, padding=16)
        marco.pack(fill="both", expand=True)
        ttk.Label(
            marco,
            text="Assignment comparte la tarifa de Video. Los cambios recalculan los totales.",
            wraplength=360,
        ).grid(row=0, column=0, columnspan=2, sticky="w", pady=(0, 10))

        audio_var = tk.StringVar(value=f"{self.tarifas['audio']:.2f}")
        video_var = tk.StringVar(value=f"{self.tarifas['video']:.2f}")
        ttk.Label(marco, text="Audio por minuto ($)").grid(row=1, column=0, sticky="w", pady=4)
        ttk.Entry(marco, textvariable=audio_var, width=14).grid(row=1, column=1, sticky="ew", pady=4)
        ttk.Label(marco, text="Video/Assignment por minuto ($)").grid(
            row=2, column=0, sticky="w", pady=4
        )
        ttk.Entry(marco, textvariable=video_var, width=14).grid(
            row=2, column=1, sticky="ew", pady=4
        )
        ttk.Label(
            marco,
            text="La tarifa de los turnos por hora no se modifica aquí.",
        ).grid(row=3, column=0, columnspan=2, sticky="w", pady=(8, 4))

        def guardar() -> None:
            try:
                tarifas = almacenamiento.validar_tarifas({
                    "audio": audio_var.get().strip().replace(",", "."),
                    "video": video_var.get().strip().replace(",", "."),
                    "hora": self.tarifas["hora"],
                })
                self.tarifas = almacenamiento.guardar_tarifas(tarifas)
            except (OSError, ValueError) as error:
                messagebox.showerror(
                    "Tarifas inválidas", str(error), parent=dialogo
                )
                return

            dialogo.destroy()
            self._renderizar()
            self.estado_var.set("Tarifas guardadas; los cálculos se actualizaron.")
            self.estado_guardado.configure(foreground="#16794b")

        acciones = ttk.Frame(marco)
        acciones.grid(row=4, column=0, columnspan=2, sticky="e", pady=(8, 0))
        ttk.Button(acciones, text="Cancelar", command=dialogo.destroy).pack(side="left", padx=4)
        ttk.Button(acciones, text="Guardar tarifas", command=guardar).pack(side="left")
        marco.columnconfigure(1, weight=1)

    def _agregar_llamada(self) -> None:
        try:
            inicio = calculos.normalizar_hora(self.inicio_llamada.get())
            fin = calculos.normalizar_hora(self.fin_llamada.get())
            if calculos.minutos_reloj(inicio) == calculos.minutos_reloj(fin):
                raise ValueError("La hora de inicio y fin deben ser diferentes.")
        except ValueError as error:
            self._mostrar_error(str(error))
            return
        self.dia_actual["llamadas"].append({
            "id": f"ll_{uuid.uuid4().hex}",
            "inicio": inicio,
            "fin": fin,
            "tipo": self.tipo_llamada.get(),
            "comentario": self.comentario_llamada.get().strip(),
        })
        if self._guardar_dia():
            self.inicio_llamada.set("")
            self.fin_llamada.set("")
            self.comentario_llamada.set("")
            self._renderizar()

    def _agregar_turno(self) -> None:
        try:
            inicio = calculos.normalizar_hora(self.inicio_turno.get(), incluir_segundos=False)
            fin = calculos.normalizar_hora(self.fin_turno.get(), incluir_segundos=False)
            if calculos.minutos_reloj(inicio) == calculos.minutos_reloj(fin):
                raise ValueError("La hora de inicio y fin deben ser diferentes.")
        except ValueError as error:
            self._mostrar_error(str(error))
            return
        self.dia_actual["turnos"].append({
            "id": f"t_{uuid.uuid4().hex}",
            "inicio": inicio,
            "fin": fin,
        })
        if self._guardar_dia():
            self.inicio_turno.set("")
            self.fin_turno.set("")
            self._renderizar()

    def _alternar_tiempo_real(self) -> None:
        if self.llamada_en_curso is None:
            self.llamada_en_curso = calculos.ahora_argentina()
            self.fecha_entry.state(["disabled"])
            self.hoy_button.state(["disabled"])
            self.dia_anterior_button.state(["disabled"])
            self.dia_siguiente_button.state(["disabled"])
            self.tipo_tiempo_real_combo.state(["disabled"])
            self.tipo_tiempo_real_inicio = self.tipo_tiempo_real.get()
            self.boton_tiempo_real.configure(text="Finalizar llamada")
            self.estado_var.set(f"Llamada iniciada a las {self.llamada_en_curso:%H:%M:%S} ARG.")
            return

        fin = calculos.ahora_argentina()
        inicio = self.llamada_en_curso
        llamada = {
            "id": f"ll_{uuid.uuid4().hex}",
            "inicio": inicio.strftime("%H:%M:%S"),
            "fin": fin.strftime("%H:%M:%S"),
            "tipo": self.tipo_tiempo_real_inicio,
            "comentario": self.comentario_tiempo_real.get().strip() or "Llamada registrada en tiempo real",
        }
        self.llamada_en_curso = None
        self.fecha_entry.state(["!disabled"])
        self.hoy_button.state(["!disabled"])
        self.dia_anterior_button.state(["!disabled"])
        self.dia_siguiente_button.state(["!disabled"])
        self.tipo_tiempo_real_combo.state(["!disabled"])
        self.boton_tiempo_real.configure(text="Iniciar llamada")
        self.dia_actual["llamadas"].append(llamada)
        if self._guardar_dia():
            self.comentario_tiempo_real.set("")
            self._renderizar()

    def _editar_seleccionada(self) -> None:
        seleccion = self.tabla.selection()
        if not seleccion or not seleccion[0].startswith("llamada:"):
            messagebox.showinfo("Editar llamada", "Seleccioná una llamada para editar.", parent=self)
            return
        llamada_id = seleccion[0].split(":", 1)[1]
        llamada = next(
            (registro for registro in self.dia_actual["llamadas"] if registro["id"] == llamada_id),
            None,
        )
        if llamada is None:
            self._mostrar_error("No se encontró la llamada seleccionada.")
            return

        dialogo = tk.Toplevel(self)
        dialogo.title("Editar llamada")
        dialogo.transient(self)
        dialogo.grab_set()
        marco = ttk.Frame(dialogo, padding=12)
        marco.pack(fill="both", expand=True)
        inicio_var = tk.StringVar(value=llamada["inicio"])
        fin_var = tk.StringVar(value=llamada["fin"])
        comentario_var = tk.StringVar(value=llamada.get("comentario", ""))
        for fila, texto, variable in (
            (0, "Inicio (Argentina) HH:MM:SS", inicio_var),
            (1, "Fin (Argentina) HH:MM:SS", fin_var),
            (2, "Comentario", comentario_var),
        ):
            ttk.Label(marco, text=texto).grid(row=fila, column=0, sticky="w", pady=4)
            ttk.Entry(marco, textvariable=variable, width=36).grid(row=fila, column=1, sticky="ew", pady=4)

        def guardar_edicion() -> None:
            try:
                inicio = calculos.normalizar_hora(inicio_var.get())
                fin = calculos.normalizar_hora(fin_var.get())
                if calculos.minutos_reloj(inicio) == calculos.minutos_reloj(fin):
                    raise ValueError("La hora de inicio y fin deben ser diferentes.")
            except ValueError as error:
                messagebox.showerror("Edición inválida", str(error), parent=dialogo)
                return
            llamada.update({
                "inicio": inicio,
                "fin": fin,
                "comentario": comentario_var.get().strip(),
            })
            if self._guardar_dia():
                self._renderizar()
                dialogo.destroy()

        ttk.Button(marco, text="Guardar cambios", command=guardar_edicion).grid(
            row=3, column=1, sticky="e", pady=(8, 0)
        )
        marco.columnconfigure(1, weight=1)

    def _eliminar_seleccionada(self) -> None:
        seleccion = self.tabla.selection()
        if not seleccion:
            messagebox.showinfo("Eliminar registro", "Seleccioná una actividad.", parent=self)
            return
        clase, registro_id = seleccion[0].split(":", 1)
        campo = "llamadas" if clase == "llamada" else "turnos"
        if not messagebox.askyesno("Eliminar registro", "¿Eliminar la actividad seleccionada?", parent=self):
            return
        self.dia_actual[campo] = [
            registro for registro in self.dia_actual[campo]
            if registro["id"] != registro_id
        ]
        if self._guardar_dia():
            self._renderizar()

    def _exportar(self) -> None:
        destino = filedialog.asksaveasfilename(
            parent=self,
            title="Exportar copia",
            defaultextension=".json",
            filetypes=(("Archivos JSON", "*.json"),),
            initialfile=f"agenda_freelance_{self.fecha_actual.isoformat()}.json",
        )
        if not destino:
            return
        try:
            almacenamiento.exportar_base(Path(destino))
        except (OSError, ValueError) as error:
            self._mostrar_error(f"No se pudo exportar la copia: {error}")
            return
        self.estado_var.set("Copia JSON exportada.")

    def _importar(self) -> None:
        origen = filedialog.askopenfilename(
            parent=self,
            title="Importar copia",
            filetypes=(("Archivos JSON", "*.json"),),
        )
        if not origen:
            return
        try:
            almacenamiento.importar_base(Path(origen))
            self.tarifas = almacenamiento.cargar_tarifas()
        except (OSError, ValueError) as error:
            self._mostrar_error(f"No se pudo importar la copia: {error}")
            return
        self._cargar_dia()
        self.estado_var.set("Copia importada y guardada automáticamente.")

    def _renderizar(self) -> None:
        for item in self.tabla.get_children():
            self.tabla.delete(item)

        resumen = calculos.calcular_totales_dia(self.dia_actual, self.tarifas)
        detalles = {llamada["id"]: llamada for llamada in resumen["llamadas_detalle"]}
        llamadas_ordenadas = sorted(
            self.dia_actual["llamadas"], key=lambda llamada: llamada["inicio"]
        )
        numeros = {llamada["id"]: indice for indice, llamada in enumerate(llamadas_ordenadas, 1)}
        actividades = []

        for turno in self.dia_actual["turnos"]:
            minutos = calculos.calcular_minutos_cobrados(turno["inicio"], turno["fin"])
            horas = minutos / 60
            actividades.append((
                turno["inicio"], "turno", turno["id"], (
                    "",
                    "Turno Guardia",
                    f"{turno['inicio']} ARG",
                    f"{turno['fin']} ARG",
                    f"{horas:.1f} h",
                    f"{horas:.1f} h",
                    "Turno por hora",
                    f"${horas * self.tarifas['hora']:.2f}",
                )
            ))

        for llamada in llamadas_ordenadas:
            detalle = detalles[llamada["id"]]
            actividad = llamada.get("tipo", "audio").capitalize()
            inicio = calculos.formatear_hora_nueva_york(self.fecha_actual.isoformat(), llamada["inicio"])
            fin = calculos.formatear_hora_nueva_york(self.fecha_actual.isoformat(), llamada["fin"])
            actividades.append((
                llamada["inicio"], "llamada", llamada["id"], (
                    str(numeros[llamada["id"]]),
                    f"Llamada {actividad}",
                    f"{llamada['inicio']} ARG / {inicio}",
                    f"{llamada['fin']} ARG / {fin}",
                    calculos.formatear_duracion(detalle["segundos_reales"]),
                    f"{detalle['minutos_cobrados']} min",
                    llamada.get("comentario", ""),
                    f"${detalle['subtotal']:.2f}",
                )
            ))

        for _, clase, registro_id, valores in sorted(actividades):
            self.tabla.insert("", "end", iid=f"{clase}:{registro_id}", values=valores)

        self.resumen_dia_var.set(
            f"Hoy: ${resumen['total_dia']:.2f} | "
            f"Turnos: ${resumen['ganancia_turnos']:.2f} ({resumen['horas_turnos']:.1f} h) | "
            f"Audio: {resumen['total_minutos_freelance_audio']} min | "
            f"Video/Assignment: {resumen['total_minutos_freelance_video']} min"
        )
        self._renderizar_resumen_mensual()

    def _renderizar_resumen_mensual(self) -> None:
        mes = self.fecha_actual.strftime("%Y-%m")
        total = Decimal("0")
        dias_activos = 0
        llamadas = 0
        horas_turnos = 0.0
        for fecha in almacenamiento.listar_fechas():
            if not fecha.startswith(mes):
                continue
            try:
                dia = almacenamiento.cargar_dia(fecha)
            except ValueError as error:
                self._mostrar_error(str(error))
                return
            if dia["turnos"] or dia["llamadas"]:
                dias_activos += 1
            calculos_dia = calculos.calcular_totales_dia(dia, self.tarifas)
            total += calculos_dia["total_dia"]
            horas_turnos += calculos_dia["horas_turnos"]
            llamadas += len(dia["llamadas"])
        self.resumen_mes_var.set(
            f"Mes {mes}: ${total:.2f} | {dias_activos} días activos | "
            f"{horas_turnos:.1f} h de turnos | {llamadas} llamadas"
        )


if __name__ == "__main__":
    AgendaApp().mainloop()
