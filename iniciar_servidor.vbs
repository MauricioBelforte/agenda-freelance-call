' ============================================================
' INICIAR SERVIDOR EN BACKGROUND (sin ventana de consola)
' ============================================================
Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
strDir = fso.GetParentFolderName(WScript.ScriptFullName)
strScript = strDir & "\iniciar_servidor.ps1"
WshShell.Run "powershell -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & strScript & """", 0, False
