# Pruebas E2E web — Serenity BDD + Cucumber + Screenplay

Pruebas de punta a punta por la interfaz web, en Chrome, siguiendo `CONTEXTO_E2E_SCREENPLAY.md` (el taller de Buggy Cars de Calidad de Software). Son las únicas E2E del proyecto: la suite anterior, que llamaba directamente a la API del backend (`reservas-backend/src/test/java/.../e2e`), se retiró. Qué prueba cada escenario y qué falta para cubrir todos los roles: [`docs/pruebas-e2e-web.pdf`](../docs/pruebas-e2e-web.pdf).

## Stack

Java 17, Gradle (wrapper 8.10.2), Serenity BDD 4.1.10, Cucumber 7, Selenium 4 y Chrome, con el patrón Screenplay. El plugin `net.serenity-bdd.serenity-gradle-plugin` genera el reporte con `aggregate`.

## Antes de correr

La aplicación tiene que estar arriba:

```bash
cd reservas-backend && docker compose up -d
RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS=100000 ./mvnw spring-boot:run     # API en :8080
cd frontend && npm ci && npm run dev                                    # web en :5173
```

`RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS` sube el límite de registros por IP (5 por defecto): las pruebas crean cuentas nuevas en cada escenario desde la misma máquina.

## Ejecutar

```bash
./gradlew clean test aggregate
./gradlew clean test aggregate -Ddemo.delay.ms=2500                         # con pausas para exponer
./gradlew clean test aggregate -Dheadless.mode=true -Ddemo.delay.ms=0       # sin ventana (CI)
./gradlew test --tests '*BookingRunner' -Dheadless.mode=true                 # un solo módulo
```

El reporte queda en `target/site/serenity/index.html`. Las URL están en `src/test/resources/serenity.conf` (`pages.appUrl`, `app.api.url`) y se pueden cambiar con `-Dpages.appUrl=...`.

## Escenarios

| Feature | Escenarios | Qué valida al final |
|---|---|---|
| `authentication/register_account` | Registro de cliente y de proveedor, y entrada con la cuenta nueva | Mensaje de cuenta creada y nombre y rol en la cabecera |
| `authentication/sign_in` | Login correcto; contraseña errada y correo no registrado | Cabecera con el usuario; mensaje de error y sigue en `/login` |
| `booking/services_and_availability` | Servicios del negocio desde el catálogo; horarios libres de mañana | Nombre y duración del servicio; horarios de 08:00 a 16:00 |
| `booking/service_booking` | Reservar; horario ya tomado; cancelar | Reserva confirmada en el historial; las 10:00 no se ofrecen; estado cancelada |
| `booking/booking_history` | Historial y filtro por estado | Cantidad de reservas; todas las filtradas con el estado pedido |
| `provider/opening_hours` | El proveedor crea un recurso y su horario de lunes a viernes | Al volver a abrir, el lunes 09:00-18:00 y el sábado cerrado |
| `access/role_permissions` | Cliente en el área del proveedor, proveedor en el área del cliente, visitante sin sesión | Termina en su propia pantalla o en el login |
| `reports/occupancy_report` | Ocupación del recurso con una reserva | 1 confirmada y el porcentaje calculado (60 min de 1080 = 5,6 %) |
| `full_flows/client_full_flow` | **Flujo completo del cliente:** registro, login, reservar desde el catálogo, historial, cancelar y volver a consultar | Confirmada, luego cancelada, y el horario libre otra vez |
| `full_flows/provider_full_flow` | **Flujo completo del proveedor:** registro del negocio, recurso con horario, servicio con recurso, un cliente reserva por la pantalla, agenda, cancelar con motivo, reportes | Confirmada en la agenda, luego cancelada, y 1 cancelación en el reporte |
| `full_flows/administrator_full_flow` | **Flujo completo del administrador:** primer ingreso, activar verificación en dos pasos, login con código, resumen, cambiar el rol de un cliente con código | Al menos 1 negocio activo y el rol "Proveedor" en el usuario |

## Estructura

```
src/main/java/co/edu/udea/certificacion/reservas/
├── tasks/            acciones de negocio (SignIn, BookTheSlot, CancelTheBooking...)
├── interactions/     el detalle (Authenticate, EnterSecretly, SetTheValue, LookForTheBusiness)
├── questions/        validaciones (TheText, TheBooking, TheOpeningHours, TheCurrentPage...)
├── userinterfaces/   Targets por id (AuthPages, AppShell, BookingPages, ProviderPages)
├── integrations/     ThroughTheApi (Given por la API real) y TestDatabase (cuenta administradora de prueba)
├── models/           User, BookableService
├── exceptions/       fallas con nombre (BookingNotRegisteredError, SlotStillOfferedError...)
└── utils/            TestDataFactory, AppConfig, Wait, Memory, ScenarioContext
src/test/java/.../runners/          un runner por carpeta de features
src/test/java/.../stepdefinitions/  pasos y Hooks (OnlineCast / drawTheCurtain)
src/test/resources/features/        Gherkin en inglés, sin tildes
```

## Decisiones

- **Targets por `id`.** El frontend pone ids `app-*` estables. Los elementos repetidos usan el id del dato (`#app-booking-status-{id}`); no hay XPath.
- **Los Given se preparan con la API real.** Crear el negocio, el servicio y el recurso por la interfaz en cada escenario lo haría lento y frágil. Lo que se valida (el When y el Then) siempre pasa por la interfaz.
- **`SetTheValue` para fechas y horas.** Los `input type=date/time` cambian de formato según el idioma del navegador y `sendKeys` falla; se usa el setter nativo con el evento `input` para que React registre el cambio.
- **Datos únicos.** Cada escenario crea sus propias cuentas (`TestDataFactory`, correos `@reservas.test`, a los que el backend nunca envía correo) y no depende del orden ni de corridas anteriores.
- **Contraseñas.** Se generan al vuelo, se escriben con `EnterSecretly` (`******` en el reporte) y `User.toString()` no las incluye.
- **Esperas.** Se usa la espera implícita de Selenium y `eventually(...)`; `Wait` es solo la pausa de demostración (0 por defecto).

- **Administrador.** El backend no permite crear administradores por la API ni por la pantalla, así que `TestDatabase` crea uno nuevo en la base de pruebas en cada ejecución (base de `docker-compose`, clave en la variable `DB_PASSWORD`, la de desarrollo por defecto). `Totp` calcula el código de 6 dígitos como una app autenticadora y espera una ventana nueva antes de repetir un código; por eso ese flujo tarda cerca de un minuto.

## Lo que no se automatizó

- **Completar una reserva.** El backend solo deja completar reservas que ya ocurrieron, y por la interfaz no se pueden crear reservas en el pasado. El detalle de todo lo que falta, por rol, está en [`docs/pruebas-e2e-web.pdf`](../docs/pruebas-e2e-web.pdf).
