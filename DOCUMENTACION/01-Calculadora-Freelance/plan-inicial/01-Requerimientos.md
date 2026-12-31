# Componente: Calculadora Freelance - Requerimientos Iniciales

## 1. Problema
El freelance necesita una herramienta confiable para registrar sus horas y llamadas diarias y así calcular con exactitud lo que va a cobrar a fin de mes. Las reglas de cálculo son complejas (redondeo de minutos a favor en el inicio, descarte de segundos al final, y superposición de llamadas freelance con turnos de tarifa fija por hora).

## 2. Objetivos
- Diseñar una interfaz interactiva donde el usuario pueda registrar llamadas en tiempo real o ingresarlas de forma manual.
- Registrar turnos por hora y calcular el pago a una tarifa fija.
- Implementar las reglas de redondeo y superposición para que el cálculo del pago sea 100% correcto.
- Proveer un historial diario para que las hojas anteriores queden guardadas.
- Proveer una calculadora mensual visible y a la mano para calcular el total acumulado en el mes.

## 3. Alcance
- Registro de llamadas: Hora inicio, hora fin, tipo (audio/video), comentario.
- Registro de turnos: Hora inicio, hora fin.
- Navegación diaria mediante selector de fecha.
- Persistencia de datos en `localStorage`.
- Herramientas de copia de seguridad (Exportación/Importación en JSON).

## 4. Restricciones
- La aplicación debe ser autocontenida (HTML, CSS, JS) para ser portable y liviana.
- No requiere backend; todo el cálculo y almacenamiento se realiza en el cliente.
- Debe soportar el redondeo hacia abajo para segundos finales de llamadas, excepto para los segundos iniciales del minuto de inicio, los cuales se consideran cobrados por entero.
