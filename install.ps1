# Archive — Commune Ait Melloul : installation ou mise à jour en une commande.
#
#   Ouvrez PowerShell (touche Windows, tapez « PowerShell », Entrée) et collez :
#   irm https://raw.githubusercontent.com/spaysi69/archive-app/main/install.ps1 | iex
#
# Le script télécharge le dernier programme d'installation, vérifie son empreinte SHA-256
# (publiée dans ce dépôt) et le lance. Rien d'autre n'est modifié sur l'ordinateur.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$base = 'https://raw.githubusercontent.com/spaysi69/archive-app/main'
$v    = (Invoke-RestMethod "$base/VERSION?t=$([DateTime]::Now.Ticks)").ToString().Trim()
$sha  = (Invoke-RestMethod "$base/SHA256?t=$([DateTime]::Now.Ticks)").ToString().Trim().ToLower()
$dir  = Join-Path $env:TEMP 'Archive-update'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$exe  = Join-Path $dir "Archive-Setup-$v.exe"

function Test-Setup { (Test-Path $exe) -and ((Get-FileHash $exe -Algorithm SHA256).Hash.ToLower() -eq $sha) }

Write-Host ""
Write-Host "  Archive $v : téléchargement du programme d'installation..." -ForegroundColor Green

# 1) le fichier publié dans « Releases »
try { Invoke-WebRequest "https://github.com/spaysi69/archive-app/releases/download/v$v/Archive-Setup-$v.exe" -OutFile $exe -UseBasicParsing } catch { }

# 2) sinon, les deux parties gardées dans le dépôt, réunies ici
if (-not (Test-Setup)) {
  $p0 = Join-Path $dir 'Archive-Setup.part0'; $p1 = Join-Path $dir 'Archive-Setup.part1'
  Invoke-WebRequest "$base/Archive-Setup.part0" -OutFile $p0 -UseBasicParsing
  Invoke-WebRequest "$base/Archive-Setup.part1" -OutFile $p1 -UseBasicParsing
  $out = [IO.File]::Create($exe)
  try { foreach ($p in @($p0, $p1)) { $in = [IO.File]::OpenRead($p); try { $in.CopyTo($out) } finally { $in.Close() } } } finally { $out.Close() }
  Remove-Item $p0, $p1 -Force
}

if (-not (Test-Setup)) {
  Remove-Item $exe -Force -ErrorAction SilentlyContinue
  throw "Le fichier téléchargé ne correspond pas à l'empreinte publiée. Réessayez dans quelques minutes."
}

Write-Host "  Fichier vérifié (SHA-256). Ouverture de l'installation..." -ForegroundColor Green
Start-Process $exe
