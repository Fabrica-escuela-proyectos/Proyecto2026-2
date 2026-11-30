import { useAuth } from '../../auth/AuthContext'

// el negocio del proveedor sale de /providers/me al iniciar sesion; hoy cada proveedor tiene uno
export function useBusinessId(): string {
  const { session } = useAuth()
  return session?.businessId ?? ''
}
