# API - Gestión Hatzalah

## Migraciones de Base de Datos

Este proyecto utiliza [golang-migrate](https://github.com/golang-migrate/migrate) para gestionar las migraciones de la base de datos MySQL.

### Requisitos Previos

- Docker instalado
- Archivo `.env` configurado con las credenciales de la base de datos

### Configuración

1. Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

2. Edita el archivo `.env` con tus credenciales de MySQL:

```env
DB_USER=root
DB_PASSWORD=tu_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=gestion-hatzalah
```

### Uso del Script de Migraciones

#### En Windows (CMD/PowerShell):

```cmd
# Ejecutar todas las migraciones (up)
migrate.bat

# O especifica el comando
migrate.bat up

# Revertir última migración
migrate.bat down 1

# Ver versión actual
migrate.bat version
```

#### En Linux/Mac (Bash):

Primero da permisos de ejecución:

```bash
chmod +x migrate-linux.sh
```

Luego ejecuta:

```bash
# Ejecutar todas las migraciones (up)
./migrate-linux.sh

# O especifica el comando
./migrate-linux.sh up

# Revertir última migración
./migrate-linux.sh down 1

# Ver versión actual
./migrate-linux.sh version
```

### Crear una Nueva Migración

Para crear una nueva migración, agrega dos archivos en el directorio `migrations/`:

```
migrations/
  000003_descripcion_del_cambio.up.sql
  000003_descripcion_del_cambio.down.sql
```

- El archivo `.up.sql` contiene los cambios a aplicar
- El archivo `.down.sql` contiene los comandos para revertir esos cambios

### Solución de Problemas

Si tienes problemas de conexión:

- Verifica que MySQL esté corriendo en Docker
- Asegúrate de que el puerto 3306 esté disponible
- Confirma que las credenciales en `.env` sean correctas
- Si usas Docker Desktop en Windows, `localhost` debería funcionar con `--network host`
