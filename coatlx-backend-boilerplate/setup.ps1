# Script de Inicialización de Entorno Local - Django CoatlX Boilerplate
# Ejecutar en PowerShell: .\setup.ps1

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   Iniciando Configuración del Entorno Backend CoatlX" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Comprobar si existe entorno virtual, crearlo si no existe
if (-not (Test-Path -Path "venv")) {
    Write-Host "[1/4] Creando entorno virtual de Python (venv)..." -ForegroundColor Yellow
    python -m venv venv
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: No se pudo crear el entorno virtual. Asegúrate de tener Python instalado." -ForegroundColor Red
        Exit 1
    }
} else {
    Write-Host "[1/4] Entorno virtual 'venv' detectado." -ForegroundColor Green
}

# 2. Determinar ruta del script de activación e instalar dependencias
$VenvPip = "venv\Scripts\pip.exe"
$VenvPython = "venv\Scripts\python.exe"

if (-not (Test-Path -Path $VenvPip)) {
    # Soporte para sistemas tipo Unix o bash si es ejecutado en terminales compatibles
    $VenvPip = "venv/bin/pip"
    $VenvPython = "venv/bin/python"
}

Write-Host "[2/4] Instalando requerimientos locales de Python..." -ForegroundColor Yellow
& $VenvPip install -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al instalar las dependencias locales." -ForegroundColor Red
    Exit 1
}

# 3. Correr las migraciones
Write-Host "[3/4] Ejecutando migraciones de base de datos..." -ForegroundColor Yellow
& $VenvPython manage.py migrate --settings=usuarios.settings.local
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al ejecutar las migraciones de base de datos." -ForegroundColor Red
    Exit 1
}

# 4. Cargar datos iniciales (Grupos de Administrador y Operador)
Write-Host "[4/4] Cargando grupos iniciales en base de datos (fixtures)..." -ForegroundColor Yellow
& $VenvPython manage.py loaddata initial_groups --settings=usuarios.settings.local
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al cargar los grupos predefinidos." -ForegroundColor Red
    Exit 1
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "           ¡Configuración Completada con Éxito!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Pasos siguientes recomendados:" -ForegroundColor Green
Write-Host "  1. Activar el entorno virtual:" -ForegroundColor White
Write-Host "     - PowerShell: .\venv\Scripts\Activate.ps1" -ForegroundColor Gray
Write-Host "     - Git Bash/Linux: source venv/Scripts/activate" -ForegroundColor Gray
Write-Host "  2. Crear tu cuenta de superusuario:" -ForegroundColor White
Write-Host "     python manage.py createsuperuser --settings=usuarios.settings.local" -ForegroundColor Gray
Write-Host "  3. Iniciar el servidor local:" -ForegroundColor White
Write-Host "     python manage.py runserver --settings=usuarios.settings.local" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Green
