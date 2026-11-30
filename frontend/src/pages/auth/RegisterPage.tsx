import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { accountsApi } from '../../api/endpoints'
import { Button, ErrorMessage, TextField } from '../../components/ui'

type AccountType = 'client' | 'provider'

const emptyForm = { fullName: '', email: '', cellphone: '', password: '', businessName: '' }

export function RegisterPage() {
  const navigate = useNavigate()
  const [type, setType] = useState<AccountType>('client')
  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)

  const set = (key: keyof typeof emptyForm) => (value: string) => setForm((current) => ({ ...current, [key]: value }))

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setFieldErrors({})
    setSubmitting(true)
    const data = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      cellphone: form.cellphone.trim(),
      password: form.password,
    }
    try {
      if (type === 'provider') await accountsApi.registerProvider({ ...data, businessName: form.businessName.trim() })
      else await accountsApi.registerClient(data)
      navigate('/login', { replace: true, state: { notice: 'Tu cuenta quedó creada. Ya puedes iniciar sesión.' } })
    } catch (err) {
      // las reglas (celular colombiano, politica de contrasena, correo unico) las valida el backend y aqui solo se muestran
      if (err instanceof ApiError && Object.keys(err.fields).length) setFieldErrors(err.fields)
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div>
        <h1>Crea tu cuenta</h1>
        <p className="muted">Reserva servicios o administra la agenda de tu negocio.</p>
      </div>
      <div className="card">
        <form id="app-register-form" className="form" onSubmit={onSubmit} noValidate>
          <div id="app-register-type" className="tabs" role="tablist" aria-label="Tipo de cuenta">
            <button
              id="app-register-type-client"
              type="button"
              role="tab"
              aria-selected={type === 'client'}
              className={`tab${type === 'client' ? ' active' : ''}`}
              onClick={() => setType('client')}
            >
              Soy cliente
            </button>
            <button
              id="app-register-type-provider"
              type="button"
              role="tab"
              aria-selected={type === 'provider'}
              className={`tab${type === 'provider' ? ' active' : ''}`}
              onClick={() => setType('provider')}
            >
              Tengo un negocio
            </button>
          </div>
          <ErrorMessage error={error} />
          <TextField
            id="app-register-name"
            name="fullName"
            label="Nombre completo"
            autoComplete="name"
            value={form.fullName}
            onChange={(event) => set('fullName')(event.target.value)}
            error={fieldErrors.fullName}
            required
          />
          <TextField
            id="app-register-email"
            name="email"
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => set('email')(event.target.value)}
            error={fieldErrors.email}
            required
          />
          <TextField
            id="app-register-cellphone"
            name="cellphone"
            label="Celular"
            inputMode="numeric"
            autoComplete="tel"
            hint="10 dígitos, empieza por 3."
            value={form.cellphone}
            onChange={(event) => set('cellphone')(event.target.value)}
            error={fieldErrors.cellphone}
            required
          />
          <TextField
            id="app-register-password"
            name="password"
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            hint="Mínimo 8 caracteres, con mayúscula, minúscula y un carácter especial."
            value={form.password}
            onChange={(event) => set('password')(event.target.value)}
            error={fieldErrors.password}
            required
          />
          {type === 'provider' && (
            <TextField
              id="app-register-business-name"
              name="businessName"
              label="Nombre del negocio"
              value={form.businessName}
              onChange={(event) => set('businessName')(event.target.value)}
              error={fieldErrors.businessName}
              required
            />
          )}
          <Button id="app-register-submit" type="submit" block loading={submitting}>
            Crear cuenta
          </Button>
        </form>
      </div>
      <p className="muted small" style={{ textAlign: 'center' }}>
        ¿Ya tienes cuenta?{' '}
        <Link id="app-register-login-link" to="/login">
          Inicia sesión
        </Link>
      </p>
    </>
  )
}
