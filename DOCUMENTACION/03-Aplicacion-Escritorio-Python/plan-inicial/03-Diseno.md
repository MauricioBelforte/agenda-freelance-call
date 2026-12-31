# Aplicación de escritorio Python - Diseño inicial

## Módulos
- `app.py`: ventana principal, formularios, tabla, reloj y eventos.
- `calculos.py`: reglas puras de duración, superposición y resumen.
- `almacenamiento.py`: lectura/escritura JSON por fecha, validación y reemplazo atómico.

## Modelo por día
```json
{
  "turnos": [{"id": "t_...", "inicio": "10:00", "fin": "11:00"}],
  "llamadas": [{
    "id": "ll_...",
    "inicio": "10:15:00",
    "fin": "10:25:00",
    "tipo": "audio",
    "comentario": ""
  }]
}
```

Cada acción de alta, edición o eliminación actualiza la ficha diaria. Al iniciar se lee el historial de archivos para calcular los totales del mes.
