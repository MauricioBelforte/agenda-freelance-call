# Gestor de arranque del servidor de respaldo.
# Se ejecuta al iniciar Windows y antes de abrir la agenda.

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$logFile = Join-Path $root 'data\server.log'
$serverScript = Join-Path $root 'backup_server.ps1'
$statusUrl = 'http://localhost:8080/api/status'

function Escribir-LogInicio([string]$mensaje) {
    $fecha = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
    Add-Content -Path $logFile -Value "$fecha - [INICIO] $mensaje" -Encoding utf8
}

function Es-ServidorRespaldoActivo {
    try {
        $respuesta = Invoke-WebRequest -Uri $statusUrl -UseBasicParsing -TimeoutSec 2
        if ($respuesta.StatusCode -ne 200) { return $false }
        $estado = $respuesta.Content | ConvertFrom-Json
        return $estado.status -eq 'ok' -and $estado.server -eq 'backup_server'
    } catch {
        return $false
    }
}

function Obtener-PidPuerto8080 {
    $linea = netstat -ano -p tcp | Where-Object {
        $_ -match '^\s*TCP\s+\S+:8080\s+\S+\s+LISTENING\s+(\d+)\s*$'
    } | Select-Object -First 1

    if ($linea -match 'LISTENING\s+(\d+)\s*$') {
        return [int]$matches[1]
    }
    return $null
}

function Obtener-ServidorPowerShellRegistrado {
    # HttpListener queda registrado bajo PID 4 (System). En ese caso, se busca
    # el PowerShell que ejecuta alguno de los servidores de esta agenda.
    try {
        return Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe'" | Where-Object {
            $_.CommandLine -match '(?i)(backup_server|server)\.ps1'
        } | Select-Object -First 1
    } catch {
        return $null
    }
}

if (Es-ServidorRespaldoActivo) {
    Escribir-LogInicio 'El servidor de respaldo ya estaba disponible en el puerto 8080.'
    exit 0
}

$pidPuerto = Obtener-PidPuerto8080
if ($pidPuerto) {
    try {
        $proceso = Get-Process -Id $pidPuerto
        if ($proceso.Id -eq 4) {
            $procesoRegistrado = Obtener-ServidorPowerShellRegistrado
            if (-not $procesoRegistrado) {
                Escribir-LogInicio 'El puerto 8080 está registrado por HTTP.sys, pero no se pudo identificar el servidor PowerShell responsable. No se lo cerró por seguridad.'
                exit 1
            }
            $pidPuerto = $procesoRegistrado.ProcessId
            $proceso = Get-Process -Id $pidPuerto
        }
        if ($proceso.ProcessName -notin @('powershell', 'pwsh')) {
            Escribir-LogInicio "El puerto 8080 está ocupado por $($proceso.ProcessName) (PID $pidPuerto). No se lo cerró por seguridad."
            exit 1
        }

        Stop-Process -Id $pidPuerto -Force
        Escribir-LogInicio "Se cerró el servidor PowerShell incompatible (PID $pidPuerto) que ocupaba el puerto 8080."
        Start-Sleep -Milliseconds 700
    } catch {
        Escribir-LogInicio "No se pudo liberar el puerto 8080: $($_.Exception.Message)"
        exit 1
    }
}

Start-Process -FilePath 'powershell.exe' -WindowStyle Hidden -ArgumentList @(
    '-NoProfile',
    '-ExecutionPolicy', 'Bypass',
    '-File', "`"$serverScript`""
)

for ($intento = 1; $intento -le 10; $intento++) {
    Start-Sleep -Milliseconds 500
    if (Es-ServidorRespaldoActivo) {
        Escribir-LogInicio 'Servidor de respaldo verificado correctamente en el puerto 8080.'
        exit 0
    }
}

Escribir-LogInicio 'El proceso de respaldo fue iniciado, pero la API no respondió tras 5 segundos.'
exit 1
