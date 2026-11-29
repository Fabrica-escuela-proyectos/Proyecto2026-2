import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError, clearToken, readToken, setUnauthorizedHandler, storeToken, userIdFromToken } from '../api/client'
import { accountsApi, authApi } from '../api/endpoints'
import type { Role, UserResponse } from '../api/types'

interface Session {
  user: UserResponse
  role: Role
  businessId: string | null
  businessName: string | null
}

type LoginResult = { status: 'ok'; role: Role } | { status: 'mfa-required' } | { status: 'mfa-enrollment' }

interface AuthState {
  session: Session | null
  ready: boolean
  login: (email: string, password: string, mfaCode?: string) => Promise<LoginResult>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

async function loadSession(token: string): Promise<Session> {
  const userId = userIdFromToken(token)
  if (!userId) throw new Error('La sesión no es válida')
  const user = await accountsApi.user(userId)
  let businessId: string | null = null
  let businessName: string | null = null
  if (user.role === 'PROVEEDOR') {
    const provider = await accountsApi.myProvider()
    businessId = provider.businesses[0]?.id ?? null
    businessName = provider.businesses[0]?.name ?? null
  }
  return { user, role: user.role, businessId, businessName }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  const dropSession = useCallback(() => {
    clearToken()
    setSession(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(dropSession)
    const token = readToken()
    if (!token) {
      setReady(true)
      return
    }
    loadSession(token)
      .then(setSession)
      .catch((error) => {
        // un administrador a medio enrolar conserva su token para terminar en /mfa-setup
        if (!(error instanceof ApiError && error.code === 'MFA_ENROLLMENT_REQUIRED')) dropSession()
      })
      .finally(() => setReady(true))
  }, [dropSession])

  const login = useCallback(async (email: string, password: string, mfaCode?: string): Promise<LoginResult> => {
    try {
      const response = await authApi.login(email, password, mfaCode)
      storeToken(response.token, response.expiresIn)
      try {
        setSession(await loadSession(response.token))
      } catch (error) {
        // un administrador sin MFA puede entrar, pero cualquier otra ruta le responde 403 hasta que la active
        if (error instanceof ApiError && error.code === 'MFA_ENROLLMENT_REQUIRED') return { status: 'mfa-enrollment' }
        throw error
      }
      return { status: 'ok', role: response.role }
    } catch (error) {
      if (error instanceof ApiError && error.code === 'MFA_REQUIRED') return { status: 'mfa-required' }
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // la sesion local se cierra igual aunque el servidor no responda
    }
    dropSession()
  }, [dropSession])

  const refresh = useCallback(async () => {
    const token = readToken()
    if (token) setSession(await loadSession(token))
  }, [])

  const value = useMemo(() => ({ session, ready, login, logout, refresh }), [session, ready, login, logout, refresh])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}

export function homeFor(role: Role): string {
  return role === 'ADMINISTRADOR' ? '/admin' : role === 'PROVEEDOR' ? '/provider' : '/client'
}
