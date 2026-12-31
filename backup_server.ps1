# ============================================================
# SERVIDOR DE RESPALDO AUTOMÁTICO - Freelance Tracker
# PowerShell HTTP Server con auto-backup a las 8 PM
# ============================================================

$port = 8080
$root = $PSScriptRoot
$exportsDir = Join-Path $root "data\exports"
$backupsDir = Join-Path $root "data\backups"

# Crear carpetas si no existen
if (-not (Test-Path $exportsDir)) { New-Item -ItemType Directory -Force -Path $exportsDir | Out-Null }
if (-not (Test-Path $backupsDir)) { New-Item -ItemType Directory -Force -Path $backupsDir | Out-Null }

# Estado del último backup
$script:lastBackupDate = ""

# ============================================================
# FUNCIÓN: Obtener fecha/hora en Argentina (UTC-3)
# ============================================================
function Obtener-FechaHoraArgentina {
    # Argentina usa UTC-3 (sin horario de verano)
    $offset = New-TimeSpan -Hours -3
    $utcAhora = [DateTime]::UtcNow
    $argentina = $utcAhora.Add($offset)
    return $argentina
}

# ============================================================
# FUNCIÓN: Crear respaldo automático
# ============================================================
function Crear-RespaldoAutomatico {
    # Usar zona horaria de Argentina (UTC-3)
    $ahoraArgentina = Obtener-FechaHoraArgentina
    $hoy = $ahoraArgentina.ToString("yyyy-MM-dd")
    
    if ($script:lastBackupDate -eq $hoy) { return }
    
    $exportFile = Join-Path $exportsDir "$hoy.json"
    $backupFile = Join-Path $backupsDir "$hoy.json"
    
    # Buscar si existe un full_backup creado después de las 20:00 del día anterior
    $fullBackup = Join-Path $exportsDir "full_backup_$hoy.json"
    $usarFullBackup = $false
    
    $fullBackupArchivo = Buscar-FullBackupParaFecha $hoy
    if ($fullBackupArchivo) {
        $fullData = Leer-JsonArchivo $fullBackupArchivo
        $diaData = Extraer-DiaDesdeExport $fullData $hoy
        if ($diaData) {
            $diaData | ConvertTo-Json -Depth 10 | Out-File -FilePath $backupFile -Encoding utf8 -Force
            $usarFullBackup = $true
        }
    }
    
    if ($usarFullBackup) {
        # Usar el full_backup para crear el backup diario solo si contiene el día correcto
        $diaNormalizado = Normalizar-DiaJSON $diaData $hoy
        $diaNormalizado | ConvertTo-Json -Depth 10 | Out-File -FilePath $backupFile -Encoding utf8 -Force
        $logMsg = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - Respaldo automatico creado desde full_backup (posterior a 20hs): $backupFile"
        Add-Content -Path (Join-Path $root "data\server.log") -Value $logMsg
    } elseif (Test-Path $exportFile) {
        # Usar el archivo de exportación diario
        $exportData = Leer-JsonArchivo $exportFile
        if ($exportData) {
            $normalizado = Normalizar-DiaJSON $exportData $hoy
            $normalizado | ConvertTo-Json -Depth 10 | Out-File -FilePath $backupFile -Encoding utf8 -Force
        } else {
            Copy-Item -Path $exportFile -Destination $backupFile -Force
        }
        $logMsg = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - Respaldo automatico creado: $backupFile"
        Add-Content -Path (Join-Path $root "data\server.log") -Value $logMsg
    }
    
    $script:lastBackupDate = $hoy
}

# ============================================================
# FUNCIÓN: Servir archivo estático
# ============================================================
function Servir-Estatico($context, $filePath) {
    if (Test-Path $filePath -PathType Leaf) {
        $bytes = [System.IO.File]::ReadAllBytes($filePath)
        $ext = [System.IO.Path]::GetExtension($filePath)
        $ct = switch ($ext) {
            '.html' { 'text/html; charset=utf-8' }
            '.css'  { 'text/css; charset=utf-8' }
            '.js'   { 'application/javascript; charset=utf-8' }
            '.json' { 'application/json; charset=utf-8' }
            '.png'  { 'image/png' }
            '.ico'  { 'image/x-icon' }
            default { 'application/octet-stream' }
        }
        $context.Response.ContentType = $ct
        $context.Response.ContentLength64 = $bytes.Length
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
        $context.Response.StatusCode = 404
        $errBody = [System.Text.Encoding]::UTF8.GetBytes("404 - No encontrado: $filePath")
        $context.Response.OutputStream.Write($errBody, 0, $errBody.Length)
    }
    $context.Response.Close()
}

# ============================================================
# FUNCIÓN: Responder JSON
# ============================================================
function Responder-JSON($context, $obj) {
    $json = $obj | ConvertTo-Json -Depth 10 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $context.Response.ContentType = 'application/json; charset=utf-8'
    $context.Response.ContentLength64 = $bytes.Length
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $context.Response.Close()
}

# ============================================================
# FUNCIÓN: Leer body del request
# ============================================================
function Leer-Body($context) {
    $reader = New-Object System.IO.StreamReader($context.Request.InputStream)
    $body = $reader.ReadToEnd()
    $reader.Close()
    return $body
}

# ============================================================
# FUNCIÓN: Leer JSON de un archivo, devolviendo objeto PowerShell o $null
# ============================================================
function Leer-JsonArchivo($filePath) {
    if (-not (Test-Path $filePath)) { return $null }
    try {
        $content = Get-Content $filePath -Raw -Encoding utf8
        return $content | ConvertFrom-Json
    } catch {
        return $null
    }
}

# ============================================================
# FUNCIÓN: Normalizar el objeto del día para incluir la fecha interna
# ============================================================
function Normalizar-DiaJSON($data, $fecha) {
    if ($null -eq $data) { return $null }

    $turnos = @()
    $llamadas = @()

    if ($data.PSObject.Properties.Name -contains 'turnos') {
        $turnos = $data.turnos
    }
    if ($data.PSObject.Properties.Name -contains 'llamadas') {
        $llamadas = $data.llamadas
    }

    if ($turnos -eq $null) { $turnos = @() }
    if ($llamadas -eq $null) { $llamadas = @() }

    return @{ fecha = $fecha; turnos = $turnos; llamadas = $llamadas }
}

# ============================================================
# FUNCIÓN: Extraer los datos de un día desde un export completo o desde un archivo diario
# ============================================================
function Extraer-DiaDesdeExport($data, $fecha) {
    if ($null -eq $data) { return $null }

    if ($data.PSObject.Properties.Name -contains 'dias') {
        if ($data.dias -and $data.dias.PSObject.Properties.Name -contains $fecha) {
            return $data.dias.$fecha
        }
        return $null
    }

    if ($data.PSObject.Properties.Name -contains 'turnos' -and $data.PSObject.Properties.Name -contains 'llamadas') {
        return $data
    }

    return $null
}

# ============================================================
# FUNCIÓN: Buscar un full_backup que contenga el día solicitado
# ============================================================
function Buscar-FullBackupParaFecha($fecha) {
    $corte = ([DateTime]::ParseExact($fecha, 'yyyy-MM-dd', $null)).AddDays(-1).Date.AddHours(20)
    $mejorArchivo = $null

    Get-ChildItem -Path $exportsDir -Filter 'full_backup_*.json' -File | ForEach-Object {
        if ($_.CreationTime -gt $corte) {
            $data = Leer-JsonArchivo $_.FullName
            if ($null -ne (Extraer-DiaDesdeExport $data $fecha)) {
                if ($null -eq $mejorArchivo -or $_.CreationTime -gt $mejorArchivo.CreationTime) {
                    $mejorArchivo = $_
                }
            }
        }
    }

    if ($null -ne $mejorArchivo) { return $mejorArchivo.FullName }
    return $null
}

# ============================================================
# INICIAR SERVIDOR
# ============================================================
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()

$logStart = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - Servidor iniciado en http://localhost:$port/"
Add-Content -Path (Join-Path $root "data\server.log") -Value $logStart

# ============================================================
# BUCLE PRINCIPAL
# ============================================================
while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        $path = $request.Url.LocalPath
        $method = $request.HttpMethod

        # Permitir CORS para llamadas desde la UI local
        $response.Headers.Add('Access-Control-Allow-Origin', '*')
        $response.Headers.Add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        $response.Headers.Add('Access-Control-Allow-Headers', 'Content-Type')
        
        # Verificar si es hora de backup (8 PM = 20:00 hora Argentina)
        $ahoraArgentina = Obtener-FechaHoraArgentina
        if ($ahoraArgentina.Hour -ge 20) {
            Crear-RespaldoAutomatico
        }
        
        # ============================================================
        # API ENDPOINTS
        # ============================================================
        if ($path.StartsWith("/api/")) {
            
            # --- CORS PRE-FLIGHT ---
            if ($method -eq "OPTIONS") {
                $response.StatusCode = 204
                $response.ContentLength64 = 0
                $response.Close()
                continue
            }

            # --- STATUS ---
            if ($path -eq "/api/status" -and $method -eq "GET") {
                Responder-JSON $context @{ status = "ok"; server = "backup_server"; time = (Get-Date -Format 'o') }
                continue
            }
            
            # --- SAVE DAY ---
            if ($path -eq "/api/save-day" -and $method -eq "POST") {
                $body = Leer-Body $context
                try {
                    $data = $body | ConvertFrom-Json
                    $fecha = $data.fecha
                    if ($fecha -and $data.dia) {
                        $filePath = Join-Path $exportsDir "$fecha.json"
                        $diaNormalizado = Normalizar-DiaJSON $data.dia $fecha
                        $diaNormalizado | ConvertTo-Json -Depth 10 | Out-File -FilePath $filePath -Encoding utf8 -Force
                        Responder-JSON $context @{ success = $true; file = $filePath }
                    } else {
                        Responder-JSON $context @{ success = $false; error = "Fecha o datos del día no proporcionados" }
                    }
                } catch {
                    Responder-JSON $context @{ success = $false; error = $_.Exception.Message }
                }
                continue
            }
            
            # --- LOAD DAY ---
            if ($path -match "^/api/load-day/(.+)$" -and $method -eq "GET") {
                $fecha = $matches[1]
                $exportFile = Join-Path $exportsDir "$fecha.json"
                $backupFile = Join-Path $backupsDir "$fecha.json"
                
                # Prioridad: 1) full_backup que contenga el día correcto, 2) export diario, 3) backup automático
                $archivoACargar = $null
                $diaData = $null
                
                $fullBackupArchivo = Buscar-FullBackupParaFecha $fecha
                if ($fullBackupArchivo) {
                    $fullData = Leer-JsonArchivo $fullBackupArchivo
                    $diaData = Extraer-DiaDesdeExport $fullData $fecha
                    if ($diaData) {
                        $archivoACargar = $fullBackupArchivo
                    }
                }
                
                if ((-not $archivoACargar) -and (Test-Path $exportFile)) {
                    # Usar archivo de exportación diario
                    $archivoACargar = $exportFile
                } elseif ((-not $archivoACargar) -and (Test-Path $backupFile)) {
                    # Copiar desde backups a exports y cargar
                    Copy-Item -Path $backupFile -Destination $exportFile -Force
                    $archivoACargar = $exportFile
                    $logMsg = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - Recuperado desde backup: $fecha"
                    Add-Content -Path (Join-Path $root "data\server.log") -Value $logMsg
                }
                
                if ($archivoACargar) {
                    if ($archivoACargar -and $archivoACargar -ne $exportFile -and $diaData) {
                        $content = @{ fecha = $fecha; turnos = $diaData.turnos; llamadas = $diaData.llamadas } | ConvertTo-Json -Depth 10
                    } else {
                        $dailyData = Leer-JsonArchivo $archivoACargar
                        if (-not $dailyData -and $archivoACargar -eq $exportFile -and (Test-Path $backupFile)) {
                            $dailyData = Leer-JsonArchivo $backupFile
                            if ($dailyData) {
                                $logMsg = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - Ficha recuperada desde backup: $fecha"
                                Add-Content -Path (Join-Path $root "data\server.log") -Value $logMsg
                            }
                        }
                        if ($dailyData) {
                            $normalizado = Normalizar-DiaJSON $dailyData $fecha
                            $content = $normalizado | ConvertTo-Json -Depth 10
                        } else {
                            $response.StatusCode = 500
                            Responder-JSON $context @{
                                success = $false
                                error = "La ficha $fecha contiene datos inválidos y no hay un backup JSON válido."
                            }
                            continue
                        }
                    }
                    $bytes = [System.Text.Encoding]::UTF8.GetBytes($content)
                    $response.ContentType = 'application/json; charset=utf-8'
                    $response.ContentLength64 = $bytes.Length
                    $response.OutputStream.Write($bytes, 0, $bytes.Length)
                    $response.Close()
                } else {
                    # No hay datos
                    $emptyJson = '{"fecha":"' + $fecha + '","turnos":[],"llamadas":[]}'
                    $bytes = [System.Text.Encoding]::UTF8.GetBytes($emptyJson)
                    $response.ContentType = 'application/json; charset=utf-8'
                    $response.ContentLength64 = $bytes.Length
                    $response.OutputStream.Write($bytes, 0, $bytes.Length)
                    $response.Close()
                }
                continue
            }
            
            # --- GET ALL DAYS ---
            if ($path -eq "/api/all-days" -and $method -eq "GET") {
                $dias = New-Object System.Collections.ArrayList
                # Solo archivos con formato de fecha YYYY-MM-DD.json (ignorar full_backup_*.json)
                $patronFecha = '^\d{4}-\d{2}-\d{2}$'
                if (Test-Path $exportsDir) {
                    [System.IO.Directory]::GetFiles($exportsDir, "*.json") | ForEach-Object {
                        $nombre = [System.IO.Path]::GetFileNameWithoutExtension($_)
                        if ($nombre -match $patronFecha) {
                            [void]$dias.Add($nombre)
                        }
                    }
                    [System.IO.Directory]::GetFiles($exportsDir, "full_backup_*.json") | ForEach-Object {
                        $data = Leer-JsonArchivo($_)
                        if ($data -and $data.PSObject.Properties.Name -contains 'dias') {
                            foreach ($diaClave in $data.dias.PSObject.Properties.Name) {
                                if ($diaClave -match $patronFecha -and $dias -notcontains $diaClave) {
                                    [void]$dias.Add($diaClave)
                                }
                            }
                        }
                    }
                }
                if (Test-Path $backupsDir) {
                    [System.IO.Directory]::GetFiles($backupsDir, "*.json") | ForEach-Object {
                        $nombre = [System.IO.Path]::GetFileNameWithoutExtension($_)
                        if ($nombre -match $patronFecha -and $dias -notcontains $nombre) {
                            [void]$dias.Add($nombre)
                        }
                    }
                }
                $dias = $dias | Sort-Object
                # Construir JSON manualmente para evitar problemas de serialización
                $jsonStr = '{"dias":' + ($dias | ConvertTo-Json -Compress) + '}'
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($jsonStr)
                $response.ContentType = 'application/json; charset=utf-8'
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
                $response.Close()
                continue
            }
            
            # --- EXPORT FULL (guarda export completo en data/exports/) ---
            if ($path -eq "/api/export-full" -and $method -eq "POST") {
                $body = Leer-Body $context
                try {
                    $data = $body | ConvertFrom-Json
                    $fecha = (Get-Date).ToString("yyyy-MM-dd")
                    $filePath = Join-Path $exportsDir "full_backup_$fecha.json"
                    $body | Out-File -FilePath $filePath -Encoding utf8 -Force
                    Responder-JSON $context @{ success = $true; file = $filePath }
                } catch {
                    Responder-JSON $context @{ success = $false; error = $_.Exception.Message }
                }
                continue
            }
            
            # --- BACKUP MANUAL ---
            if ($path -eq "/api/backup" -and $method -eq "POST") {
                Crear-RespaldoAutomatico
                Responder-JSON $context @{ success = $true; message = "Respaldo creado" }
                continue
            }
            
            # --- 404 API ---
            $response.StatusCode = 404
            Responder-JSON $context @{ error = "Endpoint no encontrado" }
            continue
        }
        
        # ============================================================
        # ARCHIVOS ESTÁTICOS
        # ============================================================
        if ($path -eq "/" -or $path -eq "") {
            $path = "/index.html"
        }
        
        $filePath = Join-Path $root $path.TrimStart('/')
        Servir-Estatico $context $filePath
        
    } catch {
        try {
            $context.Response.StatusCode = 500
            $errBody = [System.Text.Encoding]::UTF8.GetBytes("Error interno: $($_.Exception.Message)")
            $context.Response.OutputStream.Write($errBody, 0, $errBody.Length)
            $context.Response.Close()
        } catch {}
    }
}

$listener.Stop()
