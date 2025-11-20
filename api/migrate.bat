@echo off
REM Script para ejecutar migraciones con migrate en MySQL (Windows CMD)
REM Uso: migrate.bat [up|down|force VERSION|version]

setlocal enabledelayedexpansion

REM Cargar variables de entorno desde .env
if not exist .env (
    echo Error: Archivo .env no encontrado
    exit /b 1
)

REM Leer variables del archivo .env
for /f "usebackq tokens=1,* delims==" %%a in (".env") do (
    set "%%a=%%b"
)

REM Configuración de la base de datos con valores por defecto
if not defined DB_USER set DB_USER=root
if not defined DB_PASSWORD set DB_PASSWORD=password
if not defined DB_HOST set DB_HOST=localhost
if not defined DB_PORT set DB_PORT=3306
if not defined DB_NAME set DB_NAME=gestion-hatzalah

REM Construir URL de conexión MySQL
set DATABASE_URL=mysql://%DB_USER%:%DB_PASSWORD%@tcp(%DB_HOST%:%DB_PORT%)/%DB_NAME%

REM Obtener directorio actual y directorio de migraciones
set MIGRATIONS_DIR=%CD%\migrations

REM Comando por defecto es 'up'
set COMMAND=%1
set VERSION=%2
if "%COMMAND%"=="" set COMMAND=up

echo Ejecutando migraciones...
echo Base de datos: %DB_NAME%
echo Host: %DB_HOST%:%DB_PORT%
echo Comando: %COMMAND% %VERSION%
echo Directorio de migraciones: %MIGRATIONS_DIR%
echo.

REM Ejecutar migrate en Docker
if "%COMMAND%"=="force" (
    if "%VERSION%"=="" (
        echo Error: El comando force requiere un numero de version
        echo Uso: migrate.bat force VERSION
        exit /b 1
    )
    docker run --rm -v "%MIGRATIONS_DIR%:/migrations" --network host migrate/migrate -path=/migrations/ -database "%DATABASE_URL%" force %VERSION%
) else (
    docker run --rm -v "%MIGRATIONS_DIR%:/migrations" --network host migrate/migrate -path=/migrations/ -database "%DATABASE_URL%" %COMMAND%
)

if %errorlevel% neq 0 (
    echo.
    echo Error al ejecutar migraciones
    exit /b %errorlevel%
)

echo.
echo Migraciones completadas!
