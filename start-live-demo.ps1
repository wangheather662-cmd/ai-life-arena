$ErrorActionPreference = "Stop"

$node = "C:\Users\lkw\AppData\Local\hermes\node\node.exe"
if (-not (Test-Path $node)) {
  $node = "node"
}

Write-Host "AI Life Arena live MiroMind demo" -ForegroundColor Cyan
Write-Host "Your API key will only be stored in this PowerShell process environment." -ForegroundColor Yellow
$secureKey = Read-Host "Paste MIROMIND_API_KEY" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
try {
  $plainKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  $env:MIROMIND_API_KEY = $plainKey
  if (-not $env:MIROMIND_MODEL) {
    $env:MIROMIND_MODEL = "mirothinker-1-7-deepresearch"
  }
  Write-Host "Starting local server at http://127.0.0.1:4173" -ForegroundColor Green
  & $node local-server.mjs
}
finally {
  if ($bstr -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
  Remove-Item Env:\MIROMIND_API_KEY -ErrorAction SilentlyContinue
  Remove-Variable plainKey -ErrorAction SilentlyContinue
}
