# Pruebas E2E web — qué prueba cada una y qué falta

Plataforma de Reservas de Servicios · Calidad de Software · UdeA 2026-2 · rama `feature/frontend-web` (29 de noviembre de 2026)

## 1. Cómo están hechas

Las pruebas E2E del proyecto prueban la aplicación **a través del frontend web**, en Chrome, como lo haría una persona: abren las pantallas, escriben en los formularios, hacen clic y verifican lo que aparece en la pantalla. Viven en la carpeta `e2e-web/` y siguen el documento `CONTEXTO_E2E_SCREENPLAY.md`:

- Java 17, Gradle 8.10.2, Serenity BDD 4.1.10, Cucumber, Selenium WebDriver y Chrome, con el patrón Screenplay.
- Cadena: Feature → Runner → StepDefinition → Actor → Task → Interaction → Target → Question.
- Gherkin en inglés y sin tildes, con Background, Scenario Outline y Examples donde hay varios casos.
- Los Targets usan `By.id` sobre ids estables con prefijo `app-` que pone el frontend; no hay XPath.
- Las contraseñas se escriben con `EnterSecretly` (aparecen como `******` en el reporte) y se generan al vuelo.
- Cada escenario crea sus propias cuentas y datos (`TestDataFactory`), así que no depende del orden ni de corridas anteriores.
- Toda prueba termina en una Question que revisa algo visible en la pantalla.

Se retiró la suite anterior, que llamaba directamente a la API del backend sin pasar por el frontend.

> **Única excepción a "todo por el frontend":** algunos `Given` preparan el punto de partida con la API real del backend (clase `ThroughTheApi`): registrar al proveedor de un negocio, crear su servicio y su recurso con horario, o hacer la reserva de "otro cliente". No se valida nada con eso: lo que se prueba (el `When`) y lo que se verifica (el `Then`) siempre pasa por la interfaz. Se hizo así para que cada escenario no tenga que montar un negocio completo por la pantalla, lo que lo haría lento y frágil. Todas esas acciones también existen en el frontend, así que se pueden pasar a la interfaz si el docente lo exige (ver sección 4).

**Resultado de la última ejecución:** 8 features, 18 escenarios, 18 en verde (`./gradlew clean test aggregate -Dheadless.mode=true -Ddemo.delay.ms=0`), repetida tres veces seguidas. Para confirmar que las pruebas realmente detectan errores, se cambió a propósito una expectativa (2 reservas → 3) y la prueba falló como debía.

## 2. Qué prueba y qué hace cada escenario

### 2.1 Autenticación — `authentication/`

| Escenario | Rol | Qué hace en la pantalla | Qué verifica al final |
|---|---|---|---|
| A new client registers and signs in with the new account | Visitante → Cliente | Abre el registro, elige "Soy cliente", llena nombre, correo, celular y contraseña, crea la cuenta y luego inicia sesión con ella | El mensaje "Tu cuenta quedó creada" y, después del login, su nombre y el rol "Cliente" en la cabecera |
| A new provider registers and signs in with the new account | Visitante → Proveedor | Igual, con "Tengo un negocio" y el nombre del negocio | Mensaje de cuenta creada y el rol "Proveedor" en la cabecera |
| A registered client signs in successfully | Cliente | Inicia sesión con su correo y contraseña | Su nombre y el rol "Cliente" en la cabecera |
| Sign in rejected: a wrong password | Cliente | Inicia sesión con una contraseña equivocada | El mensaje "Correo o contraseña incorrectos" y sigue en `/login` |
| Sign in rejected: an unregistered email | Visitante | Inicia sesión con un correo que no existe | El mismo mensaje y sigue en `/login` |

### 2.2 Servicios y disponibilidad — `booking/services_and_availability.feature`

Punto de partida (Background): el proveedor Laura tiene un negocio con el servicio "Consulta general" (60 min, $50.000) y un recurso que atiende de 08:00 a 17:00 todos los días; Carlos es un cliente con sesión iniciada.

| Escenario | Rol | Qué hace en la pantalla | Qué verifica al final |
|---|---|---|---|
| A client sees the services offered by a business | Cliente | Entra a "Reservar servicio", recorre el catálogo página por página hasta encontrar el negocio y lo abre | El servicio "Consulta general" aparece en la lista con duración "1 h" |
| A client checks the availability of a service | Cliente | Abre el negocio, elige el servicio y pone la fecha de mañana | Se ofrecen exactamente los horarios de 08:00 a 16:00 (uno por hora) |

### 2.3 Reservas — `booking/service_booking.feature`

Mismo punto de partida, con el servicio "Limpieza dental".

| Escenario | Rol | Qué hace en la pantalla | Qué verifica al final |
|---|---|---|---|
| A client books an available time slot | Cliente | Elige el servicio, la fecha de mañana y las 10:00, pulsa "Reservar" y confirma en el diálogo; luego abre "Mis reservas" | La reserva de "Limpieza dental" a las 10:00 aparece en su historial como Confirmada |
| A time slot that is already booked is no longer offered | Cliente | Otro cliente ya reservó mañana a las 10:00; Carlos consulta los horarios de mañana | La lista de horarios no está vacía y no incluye las 10:00 (no hay sobrecupo) |
| A client cancels a booking | Cliente | Tiene una reserva mañana a las 11:00; en "Mis reservas" pulsa "Cancelar" y confirma | Esa reserva aparece en el historial como Cancelada |

### 2.4 Historial de reservas — `booking/booking_history.feature`

Punto de partida: Carlos tiene una reserva confirmada mañana a las 09:00 y otra que canceló a las 12:00.

| Escenario | Rol | Qué hace en la pantalla | Qué verifica al final |
|---|---|---|---|
| A client checks his booking history | Cliente | Abre "Mis reservas" | Hay exactamente 2 reservas en su historial |
| Filter by status: confirmed | Cliente | Pulsa el filtro "Confirmadas" | La lista no está vacía y todas las reservas son Confirmadas |
| Filter by status: cancelled | Cliente | Pulsa el filtro "Canceladas" | La lista no está vacía y todas las reservas son Canceladas |

### 2.5 Horario de atención — `provider/opening_hours.feature`

| Escenario | Rol | Qué hace en la pantalla | Qué verifica al final |
|---|---|---|---|
| A provider defines the opening hours of a new resource | Proveedor | En "Recursos y horarios" crea el recurso "Consultorio 1", le pone de 09:00 a 18:00 de lunes a viernes, guarda y vuelve a abrir la página | Tras recargar (o sea, lo que quedó guardado), el lunes muestra 09:00-18:00 y el sábado sigue cerrado |

### 2.6 Acceso según el rol — `access/role_permissions.feature`

| Escenario | Rol | Qué hace en la pantalla | Qué verifica al final |
|---|---|---|---|
| A client tries to open the provider services section | Cliente | Con sesión de cliente, escribe la dirección de "Servicios" del proveedor | Termina en su propio inicio de cliente (`/client`) |
| A provider tries to open the client bookings section | Proveedor | Con sesión de proveedor, abre "Mis reservas" del cliente | Termina en su panel de proveedor (`/provider`) |
| A visitor without a session is sent to the login page | Visitante | Sin iniciar sesión, abre "Mis reservas" | Termina en la página de login |

### 2.7 Reporte de ocupación — `reports/occupancy_report.feature`

| Escenario | Rol | Qué hace en la pantalla | Qué verifica al final |
|---|---|---|---|
| A provider sees the occupancy generated by a booking | Proveedor | Un cliente reservó mañana a las 10:00; el proveedor inicia sesión, entra a "Reportes" y consulta de hoy a mañana | El reporte muestra 1 reserva confirmada y el uso del recurso calculado (60 min de 1.080 disponibles = 5,6 %) |

## 3. Cobertura por rol

| Rol | Flujos probados por el frontend | Flujos con pantalla pero sin prueba todavía |
|---|---|---|
| Visitante | Registro (cliente y proveedor), login correcto e incorrecto, redirección al login | — |
| Cliente | Catálogo, servicios del negocio, disponibilidad, reservar, horario ocupado, cancelar, historial y filtros, permisos | Resumen de inicio, perfil, cerrar sesión, rechazo de cancelación con menos de 1 hora |
| Proveedor | Crear recurso y horario semanal, reporte de ocupación, permisos | Servicios (crear, editar, desactivar, reactivar, asignar recursos), editar, desactivar y reactivar recursos, cierres puntuales, agenda (ver reservas, cancelar con motivo, completar), datos del negocio, antelación mínima, reportes por día y por semana, servicios más reservados, valor de las reservas, panel |
| Administrador | Ninguno | Activar la verificación en dos pasos, login con código, resumen de la plataforma, buscar usuario, cambiar rol, eliminar cuenta |

## 4. Qué falta para probar todo el flujo de todos los roles

La mayor parte de lo que falta **no es código de la aplicación**: las pantallas ya existen y funcionan contra el backend, solo faltan las pruebas. Otra parte necesita **herramientas de prueba** (código dentro de `e2e-web/`, no de la aplicación). Y unas pocas cosas **sí son código faltante** en la aplicación.

### 4.1 Solo faltan pruebas (la aplicación ya lo tiene)

| Qué falta probar | Rol | Por qué no está |
|---|---|---|
| Crear, editar, desactivar y reactivar un servicio; asignarle recursos | Proveedor | Tiempo: la pantalla "Servicios" ya lo hace contra la API |
| Editar, desactivar y reactivar un recurso; desactivar con reservas futuras (diálogo de confirmación) | Proveedor | Tiempo: pantalla "Recursos y horarios" |
| Registrar y eliminar un cierre puntual, incluido el caso que cancela reservas | Proveedor | Tiempo: panel "Cierres puntuales" |
| Ver la agenda del negocio por fechas y estado, y cancelar una reserva con motivo | Proveedor | Tiempo: pantalla "Agenda de reservas" |
| Editar los datos del negocio y la antelación mínima | Proveedor | Tiempo: pantalla "Mi negocio" |
| Reportes por día y por semana, servicios más reservados, valor de las reservas, cancelaciones por origen | Proveedor | Tiempo: pantalla "Reportes" |
| Resumen de inicio, perfil y cerrar sesión | Cliente y proveedor | Tiempo |
| Preparar todos los `Given` por la pantalla en vez de la API | Todos | Decisión de diseño (velocidad). Todas esas acciones existen en el frontend; cambiarlo es reescribir `ThroughTheApi` como Tasks de interfaz, sin tocar la aplicación |

### 4.2 Faltan herramientas de prueba (código en `e2e-web/`, no en la aplicación)

| Qué falta probar | Rol | Qué se necesita |
|---|---|---|
| Todo el rol administrador: activar MFA, login con código de 6 dígitos, resumen de la plataforma, cambiar rol y eliminar cuentas | Administrador | **(a)** Una cuenta administradora: no se puede crear por la API ni por la pantalla (es una regla de seguridad del backend); se crea al arrancar con las variables `BOOTSTRAP_ADMIN_*`. Hay que configurarlas en el entorno de pruebas y en el CI. **(b)** Una utilidad que calcule el código TOTP de 6 dígitos a partir de la clave que muestra la pantalla de enrolamiento (unas 20 líneas, con la biblioteca estándar de Java). Las pantallas ya se verificaron a mano en el navegador. **(c)** Como el administrador inicial es uno solo, las pruebas tienen que correr sobre una base nueva o reutilizar su clave entre corridas |
| Completar una reserva | Proveedor | El backend solo deja completar una reserva **cuando ya pasó su hora de fin**, y ni la pantalla ni la API dejan crear reservas en el pasado. Hace falta una forma de preparar ese dato: un acceso a la base desde las pruebas o un reloj controlable en el entorno de pruebas |
| Rechazo al cancelar con menos de 1 hora | Cliente | Mismo problema: hace falta una reserva que empiece en menos de 1 hora, y la antelación mínima del negocio no deja crearla. Se necesita preparar el dato por fuera |
| Aviso por correo al cliente cuando le cancelan una reserva | Cliente | El backend envía el correo por Brevo; para verificarlo de punta a punta hace falta un buzón de pruebas (por ejemplo MailHog o un buzón de Brevo de prueba) |

### 4.3 Sí falta código en la aplicación

| Qué no se puede probar | Rol | Qué código falta |
|---|---|---|
| Recuperar la contraseña olvidada | Todos | No existe en el backend (no hay endpoint ni envío del enlace) ni en el frontend |
| Listar y buscar usuarios por nombre o correo | Administrador | El backend solo permite consultar un usuario **por su id** (`GET /users/{id}`); falta un endpoint de listado (por ejemplo `GET /users` paginado). Sin él, la pantalla de usuarios solo busca por id, que en la práctica el administrador no conoce |
| Reservas "pendientes" | Cliente y proveedor | No existe ese estado: una reserva nace Confirmada. Solo hace falta si el negocio lo pide |
| Varios negocios por proveedor | Proveedor | El modelo lo permite, pero el registro crea uno solo y no hay pantalla ni endpoint para crear otro |

## 5. Cómo ejecutarlas

1. Base de datos: `cd reservas-backend && docker compose up -d`.
2. Backend: `RATE_LIMIT_REGISTRATION_MAX_ATTEMPTS=100000 ./mvnw spring-boot:run` (el límite alto es porque cada escenario registra cuentas nuevas desde la misma máquina).
3. Frontend: `cd frontend && npm ci && npm run dev`.
4. Pruebas: `cd e2e-web && ./gradlew clean test aggregate -Dheadless.mode=true -Ddemo.delay.ms=0` (sin `-Dheadless.mode=true` se ve Chrome; con `-Ddemo.delay.ms=2500` hace pausas para exponer).
5. Reporte de Serenity: `e2e-web/target/site/serenity/index.html`.

En GitHub Actions, el job "E2E web tests" hace estos mismos pasos y deja el reporte como artefacto.
