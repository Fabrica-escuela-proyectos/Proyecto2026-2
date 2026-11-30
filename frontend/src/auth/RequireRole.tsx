import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '../api/types'
import { Loading } from '../components/ui'
import { homeFor, useAuth } from './AuthContext'

export function RequireRole({ roles }: { roles: Role[] }) {
  const { session, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <Loading label="Verificando tu sesión…" />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  // el backend tambien rechaza el rol equivocado; esto solo evita mostrar pantallas que no le corresponden
  if (!roles.includes(session.role)) return <Navigate to={homeFor(session.role)} replace />
  return <Outlet />
}
