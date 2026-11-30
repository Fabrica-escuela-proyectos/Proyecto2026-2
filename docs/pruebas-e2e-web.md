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

> **Excepciones a "todo por el frontend" (solo para preparar datos, nunca para validar):** algunos `Given` preparan el punto de partida con la API real del backend (clase `ThroughTheApi`): registrar al proveedor de un negocio, crear su servicio y su recurso con horario, o hacer la reserva de "otro cliente". El flujo completo del administrador crea su cuenta directamente en la base de pruebas (clase `TestDatabase`), porque el backend no permite crear administradores ni por la API ni por la pantalla. Lo que se prueba (el `When`) y lo que se verifica (el `Then`) siempre pasa por la interfaz. Los tres flujos completos (sección 2.8) hacen por la pantalla todo lo que el rol hace, incluido montar el negocio.

**Resultado de la última ejecución:** 11 features, 21 escenarios, 21 en verde (`./gradlew clean test aggregate -Dheadless.mode=true -Ddemo.delay.ms=0`). Para confirmar que las pruebas realmente detectan errores, se cambiaron a propósito dos expectativas (2 reservas → 3 en el historial; 1 cancelación → 2 en el reporte del proveedor) y en ambos casos la prueba falló como debía.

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

### 2.8 Flujos completos por rol — `full_flows/`

Cada uno recorre en **un solo escenario** el camino entero de un rol, como permite el documento de contexto ("se puede hacer una E2E larga en un solo escenario").

| Escenario | Rol | Qué hace en la pantalla, en orden | Qué verifica |
|---|---|---|---|
| A client registers, books a service, cancels it and the time slot is free again | Cliente | Se registra como cliente → inicia sesión → busca el negocio en el catálogo → elige el servicio, mañana a las 14:00, y confirma → abre "Mis reservas" → cancela esa reserva → vuelve a consultar los horarios de mañana | La reserva aparece Confirmada en su historial; después de cancelarla aparece Cancelada; y las 14:00 vuelven a ofrecerse como libres |
| A provider sets up the business, receives a booking, cancels it and sees it in the reports | Proveedor (y un cliente) | El proveedor se registra con su negocio → inicia sesión → crea "Consultorio 1" con horario de 08:00 a 17:00 todos los días → crea el servicio "Valoracion inicial" (60 min, $40.000) y le asigna el recurso → cierra sesión. Un cliente se registra, busca el negocio por su nombre en el catálogo, reserva mañana a las 09:00 y cierra sesión. El proveedor vuelve a entrar → abre su agenda → cancela la reserva escribiendo el motivo → consulta los reportes de hoy a mañana | La reserva del cliente aparece Confirmada en la agenda; después de cancelarla aparece Cancelada; y el reporte muestra 1 reserva cancelada |
| An administrator enables two-step verification, checks the platform and changes a role | Administrador | El administrador entra por primera vez y la app lo lleva a activar la verificación en dos pasos → lee la clave de la pantalla y escribe el código de 6 dígitos (como una app autenticadora) → vuelve a entrar con contraseña y código → ve el resumen de la plataforma → busca a un cliente por su id y le cambia el rol a Proveedor confirmando con otro código | El resumen muestra al menos 1 negocio activo y el usuario queda con el rol "Proveedor" |

## 3. Cobertura por rol

| Rol | Flujos probados por el frontend | Flujos con pantalla pero sin prueba todavía |
|---|---|---|
| Visitante | Registro (cliente y proveedor), login correcto e incorrecto, redirección al login | — |
| Cliente | **Flujo completo**; catálogo, servicios del negocio, disponibilidad, reservar, horario ocupado, cancelar, historial y filtros, cerrar sesión, permisos | Resumen de inicio, perfil, rechazo de cancelación con menos de 1 hora |
| Proveedor | **Flujo completo**: registro del negocio, recurso con horario semanal, crear servicio y asignarle el recurso, agenda, cancelar con motivo, reporte de cancelaciones; además, reporte de ocupación y permisos | Editar, desactivar y reactivar servicios y recursos, cierres puntuales, completar una reserva, datos del negocio, antelación mínima, reportes por semana, servicios más reservados, valor de las reservas, panel |
| Administrador | **Flujo completo**: activar la verificación en dos pasos, login con código, resumen de la plataforma, buscar usuario y cambiar su rol con código | Eliminar una cuenta |

## 4. Qué falta para probar todo el flujo de todos los roles

La mayor parte de lo que falta **no es código de la aplicación**: las pantallas ya existen y funcionan contra el backend, solo faltan las pruebas. Otra parte necesita **herramientas de prueba** (código dentro de `e2e-web/`, no de la aplicación). Y unas pocas cosas **sí son código faltante** en la aplicación.

### 4.1 Solo faltan pruebas (la aplicación ya lo tiene)

| Qué falta probar | Rol | Por qué no está |
|---|---|---|
| Editar, desactivar y reactivar un servicio | Proveedor | Tiempo: la pantalla "Servicios" ya lo hace contra la API (crear y asignar recursos ya está en el flujo completo) |
| Editar, desactivar y reactivar un recurso; desactivar con reservas futuras (diálogo de confirmación) | Proveedor | Tiempo: pantalla "Recursos y horarios" |
| Registrar y eliminar un cierre puntual, incluido el caso que cancela reservas | Proveedor | Tiempo: panel "Cierres puntuales" |
| Filtrar la agenda por fechas y estado | Proveedor | Tiempo: pantalla "Agenda de reservas" (ver y cancelar con motivo ya está en el flujo completo) |
| Editar los datos del negocio y la antelación mínima | Proveedor | Tiempo: pantalla "Mi negocio" |
| Reportes por semana, servicios más reservados, valor de las reservas, cancelaciones por origen | Proveedor | Tiempo: pantalla "Reportes" |
| Eliminar una cuenta | Administrador | Tiempo: misma pantalla y mismo mecanismo de código que el cambio de rol, que ya está probado |
| Resumen de inicio y perfil | Cliente y proveedor | Tiempo |
| Preparar los `Given` de los escenarios cortos por la pantalla en vez de la API | Todos | Decisión de diseño (velocidad). Los flujos completos ya lo hacen todo por la pantalla |

### 4.2 Faltan herramientas de prueba (código en `e2e-web/`, no en la aplicación)

| Qué falta probar | Rol | Qué se necesita |
|---|---|---|
| *(Resuelto)* Rol administrador | Administrador | Ya se agregaron las dos herramientas que faltaban, y el flujo completo del administrador pasa: **`TestDatabase`** crea en la base de pruebas una cuenta administradora nueva y sin verificación en dos pasos en cada ejecución (el backend no permite crearla por la API ni por la pantalla; usa la base de `docker-compose` y la clave de `DB_PASSWORD`). **`Totp`** calcula el código de 6 dígitos como una app autenticadora (RFC 6238, comprobado con el vector oficial) y espera una ventana nueva de 30 s antes de reutilizar un código |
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
