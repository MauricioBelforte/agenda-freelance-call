@echo off
echo ============================================
echo  Servidor HTTP Local - Agenda Freelance
echo ============================================
echo.
echo  Abre tu navegador en: http://localhost:8000
echo  Presiona CTRL+C para detener el servidor
echo.
powershell -Command "& {$p='c:\Users\Fiammabelforte\OneDrive\Escritorio\agenda'; $l=[System.Net.HttpListener]::new(); $l.Prefixes.Add('http://localhost:8000/'); $l.Start(); Write-Host 'Servidor corriendo en http://localhost:8000/'; while($l.IsListening){$c=$l.GetContext();$r=$c.Request;$p2=$r.Url.LocalPath.TrimStart('/');if(!$p2){$p2='index.html'};$f=Join-Path $p $p2;if(Test-Path $f){$b=[System.IO.File]::ReadAllBytes($f);$ct='text/plain';if($p2 -like '*.html'){$ct='text/html'}elseif($p2 -like '*.css'){$ct='text/css'}elseif($p2 -like '*.js'){$ct='application/javascript'}elseif($p2 -like '*.json'){$ct='application/json'};$c.Response.ContentType=$ct;$c.Response.ContentLength64=$b.Length;$c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404};$c.Response.Close()}}"