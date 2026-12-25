# Ejecuta las pruebas en Edge sin ventana. Termina con código 1 si alguna falla.
param([int]$Puerto = 8123, [string]$Filtro = '')

$edge = @("${env:ProgramFiles(x86)}", "$env:ProgramFiles") |
  ForEach-Object { Join-Path $_ 'Microsoft\Edge\Application\msedge.exe' } | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { Write-Host 'No se encuentra Microsoft Edge. Abre /pruebas/ en otro navegador.'; exit 1 }

$perfil = Join-Path ([IO.Path]::GetTempPath()) "sin-repetir-pruebas-$PID"
$salida = "$perfil.html"
$servidor = Start-Process powershell -PassThru -WindowStyle Hidden -ArgumentList `
  "-NoProfile -ExecutionPolicy Bypass -File `"$PSScriptRoot\servir.ps1`" -Puerto $Puerto"
try {
  $url = "http://localhost:$Puerto/pruebas/?filtro=" + [Uri]::EscapeDataString($Filtro)
  for ($i = 0; $i -lt 50; $i++) {
    try { Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 2 | Out-Null; break } catch { Start-Sleep -Milliseconds 200 }
  }
  # Edge devuelve el control antes de terminar: se recoge su salida en un archivo
  $opciones = "--headless=new --disable-gpu --no-first-run --user-data-dir=`"$perfil`" --virtual-time-budget=10000 --dump-dom `"$url`""
  Start-Process $edge -ArgumentList $opciones -RedirectStandardOutput $salida -RedirectStandardError "$salida.err"
  for ($i = 0; $i -lt 100 -and "$html" -notmatch "</html>"; $i++) {
    Start-Sleep -Milliseconds 200
    $html = Get-Content $salida -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
  }
} finally {
  Stop-Process -Id $servidor.Id -ErrorAction SilentlyContinue
  Remove-Item $perfil, $salida, "$salida.err" -Recurse -Force -ErrorAction SilentlyContinue
}
if ($html -notmatch '(?s)<pre id="resultado" data-estado="(\w+)">(.*?)</pre>') { Write-Host 'Las pruebas no han llegado a terminar.'; exit 1 }
$estado = $Matches[1]
Write-Host ([Net.WebUtility]::HtmlDecode($Matches[2]))
if ($estado -ne 'bien') { exit 1 }
