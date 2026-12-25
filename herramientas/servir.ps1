# Servidor local de archivos estáticos, sin dependencias. Solo atiende a este equipo.
param([int]$Puerto = 8000, [switch]$Abrir, [string]$Raiz = (Split-Path $PSScriptRoot))

$tipos = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'
}
$raizCompleta = (Resolve-Path $Raiz).Path.TrimEnd('\') + '\'
$url = "http://localhost:$Puerto/"
$servidor = New-Object System.Net.HttpListener
$servidor.Prefixes.Add($url)
try { $servidor.Start() } catch {
  Write-Host "No se puede usar el puerto $Puerto. Prueba con otro: -Puerto 8080"
  exit 1
}
Write-Host "Sin repetir en $url (Ctrl+C para cerrar)"
if ($Abrir) { Start-Process $url }

try {
  while ($true) {
    # espera por tramos para que Ctrl+C funcione
    $peticion = $servidor.GetContextAsync()
    while (-not $peticion.AsyncWaitHandle.WaitOne(200)) { }
    $contexto = $peticion.Result
    $respuesta = $contexto.Response
    try {
      $relativa = [Uri]::UnescapeDataString($contexto.Request.Url.AbsolutePath).TrimStart('/')
      if ($relativa -eq '' -or $relativa.EndsWith('/')) { $relativa += 'index.html' }
      $archivo = [IO.Path]::GetFullPath([IO.Path]::Combine($raizCompleta, $relativa))
      if ($archivo.StartsWith($raizCompleta, 'OrdinalIgnoreCase') -and [IO.File]::Exists($archivo)) {
        $tipo = $tipos[[IO.Path]::GetExtension($archivo).ToLower()]
        $respuesta.ContentType = if ($tipo) { $tipo } else { 'application/octet-stream' }
        $respuesta.Headers.Add('Cache-Control', 'no-store')
        $bytes = [IO.File]::ReadAllBytes($archivo)
        if ($contexto.Request.HttpMethod -ne 'HEAD') { $respuesta.OutputStream.Write($bytes, 0, $bytes.Length) }
      } else { $respuesta.StatusCode = 404 }
    } catch { try { $respuesta.StatusCode = 500 } catch { } }
    finally { try { $respuesta.Close() } catch { } }
  }
} finally { $servidor.Stop() }
