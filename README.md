# Plataforma de Reservas de Servicios

[![CI/CD Pipeline](https://github.com/Fabrica-escuela-proyectos/Proyecto2026-2/actions/workflows/build.yml/badge.svg)](https://github.com/Fabrica-escuela-proyectos/Proyecto2026-2/actions/workflows/build.yml)
[![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=Fabrica-escuela-proyectos_Proyecto2026-2&metric=alert_status&token=a43ea8fbb63051c3419326a17818e445fec666d6)](https://sonarcloud.io/summary/new_code?id=Fabrica-escuela-proyectos_Proyecto2026-2)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=Fabrica-escuela-proyectos_Proyecto2026-2&metric=coverage&token=a43ea8fbb63051c3419326a17818e445fec666d6)](https://sonarcloud.io/summary/new_code?id=Fabrica-escuela-proyectos_Proyecto2026-2)

Plataforma full stack para que proveedores (clínicas, consultorios, salones, centros deportivos) publiquen servicios, recursos y horarios, y sus clientes los reserven. Proyecto de Fábrica Escuela / CodeF@ctory (Universidad de Antioquia, 2026-2).

## Stack

- Backend: Java 17 y Spring Boot 4.1.1, monolito modular
- Frontend: React 19, Vite 6 y TypeScript, consumiendo la API REST
- PostgreSQL 16 con Flyway (migraciones) y JPA/Hibernate
- Seguridad: JWT con tabla de sesiones, BCrypt, roles y MFA (TOTP) obligatorio para administradores
- Pruebas: JUnit, Mockito y Testcontainers en el backend; E2E por historia de usuario (Cucumber + Serenity Screenplay contra la API, en `reservas-backend`) y E2E web (Serenity 4.1.10, Selenium y Screenplay, en `e2e-web`); cobertura con JaCoCo y análisis en SonarCloud
- CI/CD con GitHub Actions y despliegue con Docker en Render

## Estructura

| Carpeta | Contenido |
|---|---|
| [`reservas-backend/`](reservas-backend) | API, `Dockerfile` y `docker-compose.yml` |
| [`frontend/`](frontend) | Aplicación web por rol (cliente, proveedor, administrador) |
| [`e2e-web/`](e2e-web) | Pruebas E2E por la interfaz (Gradle + Serenity + Screenplay) |
| [`docs/`](docs) | Arquitectura y ADR, API, modelo de BD, guías y planes por sprint |
| [`.github/`](.github) | Pipeline de CI/CD y plantilla de reporte de bugs |

## Ejecutar en local

Requisitos: JDK 17 (con JDK 24 Lombok falla sin avisar), Node 22, Docker y Chrome (para las pruebas web).

```bash
cd reservas-backend
docker compose up -d      # PostgreSQL de desarrollo
./mvnw spring-boot:run    # API en http://localhost:8080
./mvnw clean test         # unitarias, de integración y E2E por HU (necesitan Docker)
./mvnw test -Dtest=RunCucumberTest   # solo las E2E por historia de usuario
```

```bash
cd frontend
npm ci
npm run dev               # web en http://localhost:5173 (reenvía /api al backend)
```

```bash
cd e2e-web                # con backend y frontend arriba
./gradlew clean test aggregate -Dheadless.mode=true -Ddemo.delay.ms=0
# reporte: e2e-web/target/site/serenity/index.html
```

Para las pruebas web, el backend debe arrancar con `RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS=100000`, porque cada escenario registra cuentas nuevas. Detalle en [`e2e-web/README.md`](e2e-web/README.md) y en la [guía de desarrollo local](docs/guia-desarrollo-local.md).

## Pipeline

En cada push a `main` se ejecutan: pruebas → análisis de SonarCloud → build del JAR → despliegue en Render. En paralelo corren dos jobs E2E que no bloquean el despliegue: "E2E tests" (por historia de usuario, contra la API) y "E2E web tests" (levanta PostgreSQL, el backend y el frontend y prueba en Chrome headless); cada uno deja su reporte de Serenity como artefacto. Los pull requests ejecutan las mismas validaciones sin desplegar. Detalle en la [guía de despliegue](docs/guia-despliegue-render.md).

## Documentación clave

- [Arquitectura y decisiones (ADR)](docs/arquitectura)
- [Contratos y errores de la API](docs/api) y [guía de Swagger/OpenAPI](docs/api/guia-swagger-openapi.md) (`/swagger-ui.html` en local; en Render apagado salvo `SWAGGER_ENABLED=true`)
- [Plan del Sprint 2](docs/sprint-2/plan-de-trabajo-sprint-2.md) y [estado del proyecto](docs/sprint-2/handoff-contexto.md)
- [Política de MFA (ADR-004)](docs/arquitectura/adr/ADR-004-politica-mfa.md)



