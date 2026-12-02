# Gestión Hatzalah

Sistema de gestión integral para una ONG de atención médica de emergencias pre-hospitalarias, desarrollado como **proyecto final de Ingeniería en Informática** en el [ITBA](https://www.itba.edu.ar/) (2026).

Digitaliza el flujo de trabajo de la organización: registro y asignación de emergencias, reportes médicos completados en campo, inventario de insumos vinculado a cada intervención, y coordinación de eventos y capacitaciones de voluntarios.

**Autores:** Alberto Bendayan, Francisco Quian Blanco, Theo Stanfield.

| Web (administradores) | Móvil (voluntarios) |
|---|---|
| <img src="informes/figs/web-emergencias.png" width="480"> | <img src="informes/figs/mobile-dashboard-con-emerg.jpeg" width="200"> |

> Las capturas usan datos de prueba.

## Qué incluye

Dos aplicaciones sobre un backend propio:

- **Aplicación web (administradores)**: usuarios y roles, incorporación y formación de voluntarios, emergencias, reportes médicos con exportación a PDF/CSV, inventario (insumos, ítems, categorías, pedidos de reposición, sedes e instituciones) y agenda de eventos con cupos.
- **Aplicación móvil (voluntarios)**: emergencias asignadas con alertas en tiempo real, reporte médico guiado en 11 pasos (signos vitales, lesiones, tratamientos, Glasgow, APGAR, firma de validación), inventario personal y pedidos de reposición, inscripción a eventos y directorio de voluntarios.
- **Backend**: API REST con autenticación JWT (access y refresh tokens), control de acceso por roles, WebSocket para notificaciones y envío de mails (alertas de inventario, eventos).

Roles: `admin`, `emergency_admin`, `inventory_admin`, `event_admin` y voluntario.

## Stack

| Capa | Tecnologías |
|---|---|
| Backend | Go, Gin, bun (ORM), MySQL 8, JWT, gorilla/websocket, golang-migrate |
| Web | Next.js 15, React 19, TypeScript, HeroUI, Tailwind CSS 4 |
| Móvil | Flutter (Android e iOS), Provider, go_router, Dio, SQLCipher, almacenamiento seguro de tokens |
| Infraestructura | Docker, Docker Compose, nginx como reverse proxy |

![Arquitectura](informes/figs/arquitectura.png)

El informe (`informes/`, en LaTeX) describe además una arquitectura objetivo en AWS (ECS, RDS Multi-AZ, S3 para auditoría). Este repositorio incluye el entorno completo con Docker Compose.

## Estructura

```
api/        Backend en Go (cmd/, internal/, migrations/)
web/        Aplicación web en Next.js
mobile/     Aplicación móvil en Flutter
nginx/      Configuración del reverse proxy
informes/   Informe final del proyecto (LaTeX) y figuras
```

## Cómo correrlo

### Con Docker Compose (API + web + MySQL + nginx)

1. Crear `.env` en la raíz con `DB_USER`, `DB_PASSWORD` y `DB_NAME`.
2. Crear `api/.env` (el contenedor de la API lo copia al construirse) con:
   ```env
   DATABASE_DSN=<usuario>:<password>@tcp(localhost:3306)/<base>?charset=utf8mb4&parseTime=True&loc=UTC
   JWT_SECRET=<secreto>
   MAIL_HOST=<host smtp>
   MAIL_PORT=<puerto>
   MAIL_FROM=<remitente>
   MAIL_PASSWORD=<password>
   FRONTEND_URL=http://localhost
   ```
   Dentro de Docker, el `DATABASE_DSN` se reemplaza para apuntar al servicio `mysql`.
3. Levantar los servicios:
   ```bash
   docker compose up --build
   ```
   La aplicación queda disponible en `http://localhost` (nginx enruta `/api` al backend y el resto a la web).
4. Aplicar las migraciones (ver [`api/README.md`](api/README.md)) y crear el primer usuario administrador:
   ```bash
   cd api
   ./migrate.sh up
   go run ./cmd/create-user
   ```

### Desarrollo local

```bash
# Backend (puerto 8080 por defecto)
cd api && go run ./cmd/api

# Web (http://localhost:3000)
cd web && npm install && npm run dev

# Móvil: crear mobile/.env con API_URL=http://<host>:8080
cd mobile && flutter pub get && flutter run
```

## Informe

El informe completo del proyecto (requerimientos, diseño de alto y bajo nivel, interfaces y modelo de datos) está en [`informes/`](informes/).
