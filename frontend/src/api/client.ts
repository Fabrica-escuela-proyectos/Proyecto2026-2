import type { ApiErrorBody } from './types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''
const TOKEN_KEY = 'reservas.session'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: Record<string, string>
  readonly traceId?: string

  constructor(body: ApiErrorBody) {
    super(body.message)
    this.status = body.status
    this.code = body.error
    this.fields = body.fields ?? {}
    this.traceId = body.traceId
  }
}

interface StoredSession {
  token: string
  expiresAt: number
}

// sessionStorage y no localStorage: la sesion muere al cerrar la pestana y no queda en disco mas de lo necesario
export function readToken(): string | null {
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as StoredSession
    if (Date.now() >= session.expiresAt) {
      sessionStorage.removeItem(TOKEN_KEY)
      return null
    }
    return session.token
  } catch {
    return null
  }
}

export function storeToken(token: string, expiresInSeconds: number) {
  try {
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresAt: Date.now() + expiresInSeconds * 1000 }))
  } catch {
    // sin almacenamiento la sesion dura solo mientras la app este abierta
  }
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // nada que limpiar
  }
}

let onUnauthorized: () => void = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

type Query = Record<string, string | number | undefined | null>

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Query
  headers?: Record<string, string>
  anonymous?: boolean
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = new URL(BASE_URL + path, window.location.origin)
  Object.entries(options.query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
  })

  const headers: Record<string, string> = { Accept: 'application/json', ...options.headers }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  const token = options.anonymous ? null : readToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw new ApiError({ status: 0, error: 'NETWORK_ERROR', message: 'No se pudo conectar con el servidor. Revisa tu conexión.' })
  }

  if (response.status === 204) return undefined as T
  const text = await response.text()
  const data = text ? safeJson(text) : undefined

  if (!response.ok) {
    const body = (data as ApiErrorBody | undefined) ?? {
      status: response.status,
      error: 'HTTP_' + response.status,
      message: 'El servidor respondió con un error inesperado.',
    }
    // el login con credenciales malas tambien da 401; solo una sesion vencida debe cerrar la sesion
    if (response.status === 401 && token && body.error !== 'MFA_REQUIRED') onUnauthorized()
    throw new ApiError({ ...body, status: response.status })
  }
  return data as T
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

// lee el id del usuario del token para pedir su perfil; no valida la firma, de eso se encarga el backend
export function userIdFromToken(token: string): string | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return (JSON.parse(atob(payload)) as { sub?: string }).sub ?? null
  } catch {
    return null
  }
}
