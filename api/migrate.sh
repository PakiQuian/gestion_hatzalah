#!/bin/bash

# Script para ejecutar migraciones con migrate en MySQL (Linux/Mac)
# Uso: ./migrate-linux.sh [up|down|version]

set -e

# Cargar variables de entorno
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
else
    echo "Error: Archivo .env no encontrado"
    exit 1
fi

# Configuración de la base de datos con valores por defecto
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${DB_PASSWORD:-password}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-3306}"
DB_NAME="${DB_NAME:-gestion-hatzalah}"

# Construir URL de conexión MySQL
DATABASE_URL="mysql://${DB_USER}:${DB_PASSWORD}@tcp(${DB_HOST}:${DB_PORT})/${DB_NAME}"

# Obtener el directorio del script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
MIGRATIONS_DIR="${SCRIPT_DIR}/migrations"

# Comando por defecto es 'up'
COMMAND="${1:-up}"

echo "Ejecutando migraciones..."
echo "Base de datos: ${DB_NAME}"
echo "Host: ${DB_HOST}:${DB_PORT}"
echo ""

# Ejecutar migrate en Docker
docker run --rm \
    -v "${MIGRATIONS_DIR}:/migrations" \
    --network host \
    migrate/migrate \
    -path=/migrations/ \
    -database "${DATABASE_URL}" \
    ${COMMAND}

echo ""
echo "Migraciones completadas!"
