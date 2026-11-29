import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { homeFor, useAuth } from '../../auth/AuthContext'
import { Alert, Button, ErrorMessage, TextField } from '../../components/ui'

export function LoginPage() {
  const { session, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const notice = (location.state as { notice?: string } | null)?.notice
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [needsMfa, setNeedsMfa] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)

  if (session) return <Navigate to={homeFor(session.role)} replace />

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const result = await login(email.trim(), password, needsMfa ? mfaCode.trim() : undefined)
      if (result.status === 'mfa-required') {
        setNeedsMfa(true)
      } else if (result.status === 'mfa-enrollment') {
        navigate('/mfa-setup', { replace: true })
      } else {
        const from = (location.state as { from?: string } | null)?.from
        navigate(from && from !== '/login' ? from : homeFor(result.role), { replace: true })
      }
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 && !needsMfa ? new Error('Correo o contraseña incorrectos.') : err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div>
        <h1>Inicia sesión</h1>
        <p className="muted">Gestiona tus reservas, servicios y agendas.</p>
      </div>
      <div className="card">
        <form id="app-login-form" className="form" onSubmit={onSubmit} noValidate>
          {notice && (
            <Alert id="app-success-message" tone="success">
              {notice}
            </Alert>
          )}
          <ErrorMessage error={error} />
          <TextField
            id="app-login-email"
            name="email"
            label="Correo electrónico"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={needsMfa}
          />
          <TextField
            id="app-login-password"
            name="password"
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={needsMfa}
          />
          {needsMfa && (
            <TextField
              id="app-login-mfa-code"
              name="mfaCode"
              label="Código de verificación"
              inputMode="numeric"
              autoComplete="one-time-code"
              hint="Escribe el código de 6 dígitos de tu aplicación autenticadora."
              value={mfaCode}
              onChange={(event) => setMfaCode(event.target.value)}
              autoFocus
            />
          )}
          <Button id="app-login-submit" type="submit" block loading={submitting}>
            {needsMfa ? 'Verificar y entrar' : 'Entrar'}
          </Button>
        </form>
      </div>
      <p className="muted small" style={{ textAlign: 'center' }}>
        ¿No tienes cuenta?{' '}
        <Link id="app-login-register-link" to="/register">
          Regístrate
        </Link>
      </p>
    </>
  )
}
