<#
.SYNOPSIS
  Levanta base de datos, backend y frontend, corre las pruebas E2E web y limpia al terminar.

.DESCRIPTION
  Guardar en <raiz del repo>\scripts\e2e-local.ps1. Pasos:
    1. Verifica Docker y que ningun PostgreSQL local ocupe el puerto 5432.
    2. docker compose up -d (reservas-postgres) y espera a que acepte conexiones.
    3. Arranca el backend con RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS=100000 (si no estaba arriba).
    4. Arranca el frontend con npm run dev (si no estaba arriba).
    5. Corre ./gradlew clean test aggregate en e2e-web.
    6. Apaga solo lo que el script arranco (backend y frontend) y abre el reporte de Serenity.

.PARAMETER Headed       Chrome con ventana (por defecto sin ventana).
.PARAMETER Runner       Un solo runner, por ejemplo -Runner BookingRunner.
.PARAMETER DemoDelayMs  Pausa entre pasos en ms, util para exponer (por defecto 0).
.PARAMETER FreshDb      Borra el volumen de la BD de desarrollo antes de empezar (BORRA los datos locales).
.PARAMETER KeepRunning  No apaga backend y frontend al terminar.
.PARAMETER StopDb       Detiene el contenedor de PostgreSQL al terminar.
.PARAMETER NoReport     No abre el reporte al terminar.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\e2e-local.ps1
  powershell -ExecutionPolicy Bypass -File .\scripts\e2e-local.ps1 -Headed -Runner BookingRunner -DemoDelayMs 2500
#>
[CmdletBinding()]
param(
    [switch]$Headed,
    [string]$Runner = '',
    [int]$DemoDelayMs = 0,
    [switch]$FreshDb,
    [switch]$KeepRunning,
    [switch]$StopDb,
    [switch]$NoReport
)

$root       = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $root 'reservas-backend'
$frontDir   = Join-Path $root 'frontend'
$e2eDir     = Join-Path $root 'e2e-web'
$logDir     = Join-Path $env:TEMP 'reservas-e2e'
$backendLog = Join-Path $logDir 'backend.log'
$frontLog   = Join-Path $logDir 'frontend.log'
$healthUrl  = 'http://localhost:8080/actuator/health'
$frontUrl   = 'http://localhost:5173/login'

# Solo mira el codigo HTTP: /actuator/health responde 200 si esta UP y 503 si no. No se lee el cuerpo porque
# en PowerShell 5.1 el Content de application/vnd.spring-boot.actuator.v3+json llega como bytes y -match falla.
function Test-Url([string]$url) {
    try {
        $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3
        return ($r.StatusCode -eq 200)
    } catch { return $false }
}

function Wait-Until([string]$what, [scriptblock]$check, [int]$timeoutSec, [string]$logFile = '') {
    $deadline = (Get-Date).AddSeconds($timeoutSec)
    while ((Get-Date) -lt $deadline) {
        if (& $check) { Write-Host "  OK: $what" -ForegroundColor Green; return }
        Start-Sleep -Seconds 2
    }
    throw "Tiempo agotado esperando: $what. Revisa el log: $logFile"
}

function Stop-Tree($proc) {
    if ($proc -and -not $proc.HasExited) { & taskkill /PID $proc.Id /T /F 2>$null | Out-Null }
}

foreach ($d in @($backendDir, $frontDir, $e2eDir)) {
    if (-not (Test-Path $d)) { throw "No encuentro $d. El script debe estar en <raiz del repo>\scripts\." }
}
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

$backendProc = $null
$frontProc   = $null
$testExit    = 1

try {
    Write-Host '== 1. Comprobaciones previas' -ForegroundColor Cyan
    & docker info 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Docker no responde. Abre Docker Desktop y espera a que este listo.' }

    $javaOut = cmd /c 'java -version 2>&1' | Out-String
    if ($javaOut -match 'version "(\d+)') {
        $javaMajor = [int]$Matches[1]
        if ($javaMajor -lt 17 -or $javaMajor -ge 24) {
            Write-Warning "Java $javaMajor detectado: el proyecto necesita 17 a 23 (con 24 o mas Lombok falla sin avisar). Revisa JAVA_HOME."
        }
    } else {
        Write-Warning 'No pude detectar la version de Java. Revisa JAVA_HOME.'
    }

    $owners = Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($id in $owners) {
        $p = Get-Process -Id $id -ErrorAction SilentlyContinue
        if ($p -and $p.ProcessName -eq 'postgres') {
            throw "Hay un PostgreSQL local (PID $id) ocupando el 5432. Detenlo como administrador: Get-Service *postgres* ; Stop-Service <nombre>"
        }
    }

    Write-Host '== 2. Base de datos' -ForegroundColor Cyan
    Push-Location $backendDir
    if ($FreshDb) { docker compose down -v }
    docker compose up -d
    Pop-Location
    if ($LASTEXITCODE -ne 0) { throw 'docker compose up -d fallo.' }
    Wait-Until 'PostgreSQL acepta conexiones' {
        & docker exec reservas-postgres pg_isready -U reservas_app -d reservas 2>$null | Out-Null
        $LASTEXITCODE -eq 0
    } 60

    Write-Host '== 3. Backend' -ForegroundColor Cyan
    if (Test-Url $healthUrl) {
        Write-Host '  Ya hay un backend arriba: se reutiliza (verifica que tenga RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS=100000).' -ForegroundColor Yellow
    } else {
        $env:RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS = '100000'
        $backendProc = Start-Process -FilePath 'cmd.exe' `
            -ArgumentList '/c', ('mvnw.cmd spring-boot:run > "{0}" 2>&1' -f $backendLog) `
            -WorkingDirectory $backendDir -WindowStyle Hidden -PassThru
        Wait-Until 'backend en :8080' { Test-Url $healthUrl } 240 $backendLog
    }

    Write-Host '== 4. Frontend' -ForegroundColor Cyan
    if (Test-Url $frontUrl) {
        Write-Host '  Ya hay un frontend arriba: se reutiliza.' -ForegroundColor Yellow
    } else {
        if (-not (Test-Path (Join-Path $frontDir 'node_modules'))) {
            Push-Location $frontDir; npm ci; Pop-Location
        }
        $frontProc = Start-Process -FilePath 'cmd.exe' `
            -ArgumentList '/c', ('npm run dev > "{0}" 2>&1' -f $frontLog) `
            -WorkingDirectory $frontDir -WindowStyle Hidden -PassThru
        Wait-Until 'frontend en :5173' { Test-Url $frontUrl } 90 $frontLog
    }

    Write-Host '== 5. Pruebas E2E' -ForegroundColor Cyan
    $headless = if ($Headed) { 'false' } else { 'true' }
    # --tests es una opcion de la tarea que la precede: tiene que ir justo despues de 'test', no al final
    $gradleArgs = @('clean', 'test')
    if ($Runner) { $gradleArgs += @('--tests', "*$Runner") }
    $gradleArgs += @('aggregate', "-Dheadless.mode=$headless", "-Ddemo.delay.ms=$DemoDelayMs")
    $startedAt = Get-Date
    Push-Location $e2eDir
    & .\gradlew.bat @gradleArgs
    $testExit = $LASTEXITCODE
    Pop-Location

    $report = Join-Path $e2eDir 'target\site\serenity\index.html'
    if ($testExit -eq 0) { Write-Host 'E2E: todo en verde.' -ForegroundColor Green }
    else { Write-Host "E2E: hubo fallos (codigo $testExit)." -ForegroundColor Red }
    # solo se abre si se genero en esta corrida (si Gradle fallo antes de probar, el que hay es de una corrida vieja)
    if ((Test-Path $report) -and ((Get-Item $report).LastWriteTime -gt $startedAt)) {
        if (-not $NoReport) { Invoke-Item $report }
    } else {
        Write-Warning 'No se genero un reporte nuevo: Gradle fallo antes de correr las pruebas. Mira el error de arriba.'
    }
}
finally {
    Write-Host '== Limpieza' -ForegroundColor Cyan
    Remove-Item Env:\RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS -ErrorAction SilentlyContinue
    if (-not $KeepRunning) {
        Stop-Tree $frontProc
        Stop-Tree $backendProc
    } else {
        Write-Host '  -KeepRunning: backend y frontend siguen arriba.' -ForegroundColor Yellow
    }
    if ($StopDb) { Push-Location $backendDir; docker compose stop; Pop-Location }
    Write-Host "  Logs en $logDir"
}

exit $testExit