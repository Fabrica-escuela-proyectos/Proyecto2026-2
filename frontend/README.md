# Frontend web — Agenda Pro

Aplicación React 19 + Vite 6 + TypeScript que consume la API de `reservas-backend`. No tiene datos propios ni lógica de negocio duplicada: todo lo que muestra sale de los endpoints existentes y los errores que muestra son los del backend.

## Ejecutar

Requisitos: Node 22 y el backend corriendo en `http://localhost:8080` (ver `reservas-backend/README.md`).

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # compila a dist/
npx vite preview --port 5173   # sirve dist/ con el mismo proxy
```

En desarrollo y en `preview`, Vite reenvía `/api` al backend (`API_PROXY_TARGET`, por defecto `http://localhost:8080`), así que el navegador nunca hace peticiones cruzadas y no hace falta abrir CORS. Si el frontend se publica en otro dominio, hay que definir `VITE_API_BASE_URL` al compilar y agregar ese origen a `CORS_ALLOWED_ORIGINS` del backend.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/api/` | `client.ts` (fetch, sesión, errores `ApiError`), `endpoints.ts` (una función por endpoint) y `types.ts` (contratos de la API) |
| `src/auth/` | `AuthContext` (sesión, login con MFA, perfil y negocio del proveedor) y `RequireRole` (rutas por rol) |
| `src/components/` | Componentes reutilizables (`ui.tsx`), `Layout` (cabecera, menú lateral, pie) y gráficos simples |
| `src/pages/` | Pantallas por rol: `auth/`, `client/`, `provider/`, `admin/` y el perfil |
| `src/lib/` | Formato de fechas (zona de Bogotá), pesos y porcentajes; `useAsync` para cargas |

## Pantallas por rol

| Rol | Ruta | Endpoints |
|---|---|---|
| Público | `/login`, `/register`, `/mfa-setup` | `POST /auth/login`, `POST /users`, `POST /providers`, `POST /auth/mfa/setup`, `/activate` |
| Cliente | `/client` (resumen), `/client/catalog`, `/client/catalog/:id` (reservar), `/client/bookings` | `GET /bookings/me`, `GET /businesses`, `GET /businesses/{id}`, `GET /services/{id}/availability`, `POST /bookings`, `POST /bookings/{id}/cancellation` |
| Proveedor | `/provider` (panel), `/provider/agenda`, `/provider/reports`, `/provider/services`, `/provider/resources`, `/provider/business` | reportes HU-29..33, `GET /businesses/{id}/bookings`, completar y cancelar, CRUD de servicios y recursos, horario semanal, cierres, perfil del negocio y antelación |
| Administrador | `/admin` (resumen), `/admin/users` | `GET /admin/reports/platform-summary`, `GET /users/{id}`, `PATCH /users/{id}/role` y `DELETE /users/{id}` con `X-MFA-Code` |
| Todos | `/profile` | `GET /users/{id}` (el id sale del token) y `GET /providers/me` |

La sesión se guarda en `sessionStorage` (se borra al cerrar la pestaña). Una respuesta 401 con sesión cierra la sesión y lleva al login.

## Convención de ids para las pruebas

Todos los elementos que una prueba necesita tienen un `id` estable con el prefijo `app-`, que no depende del texto visible:

- Estructura: `app-header`, `app-sidebar`, `app-main-content`, `app-footer`, `app-page-<pantalla>`, `app-nav-<sección>`.
- Formularios: `app-login-form`, `app-login-email`, `app-login-password`, `app-login-submit`, `app-register-*`, `app-booking-form`, `app-booking-service`, `app-booking-date`, `app-booking-provider`, `app-booking-submit`.
- Mensajes: `app-success-message`, `app-error-message`, `app-loading`, `app-empty-state`, `app-confirmation-modal`, `app-confirm-accept`, `app-confirm-cancel`.
- Elementos repetidos llevan el id del dato: `app-service-card-{id}`, `app-business-card-{id}`, `app-booking-row-{id}`, `app-booking-status-{id}` (con `data-status` = estado de la API), `app-booking-cancel-{id}`, `app-resource-item-{id}`, `app-agenda-row-{id}`.
- Horarios libres: `app-available-slots` y `app-available-slot-{HHmm}` (las 10:00 es `app-available-slot-1000`).
- Indicadores: `app-stat-*`, `app-report-*`, `app-summary-*`; el valor está en `<id>-value`.

Los componentes reutilizables (`TextField`, `Modal`, `StatCard`...) reciben el id por propiedad, así que un mismo componente nunca repite id en la página.

## Limitaciones conocidas (del backend)

- No hay recuperación de contraseña ni listado de usuarios: la pantalla de usuarios del administrador busca por id.
- Las reservas solo tienen tres estados (Confirmada, Completada, Cancelada); no existe "pendiente".
- El cliente no tiene un endpoint de estadísticas: su resumen se calcula con sus propias reservas.
