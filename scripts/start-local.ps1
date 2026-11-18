param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$logDirectory = Join-Path $projectRoot 'tmp\service-logs'
New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
$node = (Get-Command node.exe -ErrorAction Stop).Source
$python = @(
    (Join-Path $projectRoot '.venv\Scripts\python.exe'),
    (Join-Path $projectRoot 'venv\Scripts\python.exe'),
    (Join-Path $projectRoot 'ml_service\.venv\Scripts\python.exe')
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (!$python) { $python = (Get-Command python.exe -ErrorAction Stop).Source }

function Test-Endpoint([string]$Url) {
    try { return (Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200 }
    catch { return $false }
}

function Start-ServiceProcess($Name, $Port, $Url, $Executable, $Arguments, $Directory) {
    if (Test-Endpoint $Url) { Write-Host "$Name is already running."; return }
    if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) {
        throw "Port $Port is occupied but $Name is not healthy. Check the existing application first."
    }
    Start-Process -FilePath $Executable -ArgumentList $Arguments -WorkingDirectory $Directory -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $logDirectory "$Name.out.log") `
        -RedirectStandardError (Join-Path $logDirectory "$Name.error.log") | Out-Null
    Write-Host "Starting $Name..."
}

try {
    Start-ServiceProcess 'ML' 8000 'http://127.0.0.1:8000/health' $python '-m uvicorn ml_service.src.server:app --host 127.0.0.1 --port 8000' $projectRoot
    Start-ServiceProcess 'Backend' 5000 'http://127.0.0.1:5000/api/health' $node 'src/server.js' (Join-Path $projectRoot 'server')
    Start-ServiceProcess 'Frontend' 5173 'http://127.0.0.1:5173/' $node 'node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort' (Join-Path $projectRoot 'client')
    $endpoints = @('http://127.0.0.1:8000/health', 'http://127.0.0.1:5000/api/health', 'http://127.0.0.1:5173/')
    $deadline = (Get-Date).AddSeconds(90)
    do {
        $pending = @($endpoints | Where-Object { !(Test-Endpoint $_) })
        if (!$pending.Count) { break }
        Start-Sleep -Seconds 2
    } while ((Get-Date) -lt $deadline)
    if ($pending.Count) { throw "Services did not become ready: $($pending -join ', '). See $logDirectory" }
    Write-Host 'PickMe is ready: http://127.0.0.1:5173/' -ForegroundColor Green
    Write-Host 'Presentation: http://127.0.0.1:5173/showcase'
    if (!$NoBrowser) {
        Start-Process 'http://127.0.0.1:5173/'
        Start-Process 'http://127.0.0.1:5173/showcase'
    }
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
