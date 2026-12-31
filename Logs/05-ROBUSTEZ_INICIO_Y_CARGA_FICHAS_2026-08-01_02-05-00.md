# Robustez de inicio y carga de fichas

**Fecha:** 2026-08-01 02:05:00

## Problema original

Un servidor PowerShell anterior podía ocupar el puerto 8080. La agenda se abría, pero sus rutas `/api/*` devolvían 404 y las fichas guardadas no se sincronizaban.

## Cambios realizados

- Se agregó `iniciar_servidor.ps1` para validar `/api/status`, reutilizar el servidor correcto o reemplazar de forma controlada un PowerShell incompatible.
- Se cambió `iniciar_servidor.vbs` y `iniciar_agenda.bat` para usar el gestor.
- Se corrigió `backup_server.ps1`: antes leía `$request.HttpMethodiga`; ahora lee `$request.HttpMethod`.
- Se agregó la carga remota de un día al navegar por el calendario en `js/db.js` y `js/app.js`.

## Verificación

Se validó la sintaxis del gestor. La prueba HTTP completa requiere Windows, porque el sandbox no admite `System.Net.HttpListener`.
