# Componente: Sistema de Respaldo Automático - Requerimientos

## 1. Problema
El sistema actual usa `localStorage` del navegador para guardar los datos diarios. Cuando el usuario cierra el navegador o este borra los datos, toda la información se pierde. Se necesita un sistema más robusto que guarde los datos en archivos JSON en el filesystem.

## 2. Objetivos
- Guardar los datos diarios en archivos JSON en carpetas del sistema
- Crear respaldos automáticos a las 8 PM sin necesidad de tener el navegador abierto
- Permitir recuperar datos desde la carpeta de respaldo si no hay datos en la carpeta oficial
- Funcionar sin necesidad de instalar Python u otros lenguajes
- Iniciar automáticamente con Windows

## 3. Alcance
- Servidor HTTP local en PowerShell (puerto 8080)
- API REST para guardar/cargar datos en archivos JSON
- Scheduler interno para respaldo automático a las 8 PM
- Dos carpetas: `data/exports/` (oficial) y `data/backups/` (respaldo)
- Script de inicio automático con Windows
- Modificación de la web app para comunicarse con el servidor

## 4. Restricciones
- No requiere Python ni Node.js
- Usa PowerShell (incluido en Windows)
- El cliente solo abre Chrome desde favoritos (`http://localhost:8080`)
- El servidor debe iniciar con Windows automáticamente
- El respaldo de las 8 PM debe funcionar sin navegador abierto