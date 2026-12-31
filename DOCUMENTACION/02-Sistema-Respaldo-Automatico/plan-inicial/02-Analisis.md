# Componente: Sistema de Respaldo Automático - Análisis

## Análisis del Dominio
El problema principal es que `localStorage` del navegador no es persistente cuando se abren archivos con `file://`. Los navegadores pueden borrar los datos al cerrar.

## Alternativas Evaluadas
1. **Python HTTP Server**: Descartado porque el cliente no tiene Python instalado.
2. **Node.js Server**: Descartado porque el cliente no tiene Node.js instalado.
3. **PowerShell HTTP Server**: Elegido porque PowerShell viene incluido en Windows.
4. **Chrome Extension**: Descartado por complejidad.
5. **File System Access API**: Descartado porque no funciona con `file://`.

## Decisión
Usar **PowerShell** con `System.Net.HttpListener` para crear un servidor HTTP local.