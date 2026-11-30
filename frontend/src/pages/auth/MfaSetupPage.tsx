import QRCode from 'qrcode'
import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { clearToken, readToken } from '../../api/client'
import { authApi } from '../../api/endpoints'
import { Alert, Button, ErrorMessage, Loading, TextField } from '../../components/ui'

export function MfaSetupPage() {
  const navigate = useNavigate()
  const [uri, setUri] = useState<string | null>(null)
  const [qr, setQr] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)
  const hasToken = Boolean(readToken())
  const requested = useRef(false)

  // la clave se pide una sola vez: un segundo POST /mfa/setup choca con el primero (StrictMode monta dos veces)
  useEffect(() => {
    if (!hasToken || requested.current) return
    requested.current = true
    authApi
      .mfaSetup()
      .then(async (response) => {
        setUri(response.otpauthUri)
        setQr(await QRCode.toDataURL(response.otpauthUri, { margin: 1, width: 196 }))
      })
      .catch(setError)
  }, [hasToken])

  if (!hasToken) return <Navigate to="/login" replace />

  const secret = uri ? new URL(uri).searchParams.get('secret') : null

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await authApi.mfaActivate(code.trim())
      // la sesion actual se emitio sin segundo factor: se vuelve a entrar con el codigo
      clearToken()
      navigate('/login', { replace: true, state: { notice: 'Verificación activada. Inicia sesión con tu código.' } })
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div>
        <h1>Activa la verificación en dos pasos</h1>
        <p className="muted">Las cuentas de administración la necesitan antes de usar la plataforma.</p>
      </div>
      <div id="app-mfa-setup" className="card form">
        <ErrorMessage error={error} />
        {!uri && !error && <Loading label="Generando tu clave…" />}
        {uri && (
          <>
            <Alert tone="info">Escanea el código con Google Authenticator, Microsoft Authenticator o similar.</Alert>
            {qr && (
              <div className="qr">
                <img id="app-mfa-qr" src={qr} alt="Código QR de la verificación en dos pasos" width={196} height={196} />
              </div>
            )}
            {secret && (
              <p className="small muted">
                O escribe la clave manualmente: <span id="app-mfa-secret" className="code">{secret}</span>
              </p>
            )}
            <form id="app-mfa-form" className="form" onSubmit={onSubmit}>
              <TextField
                id="app-mfa-code"
                name="code"
                label="Código de 6 dígitos"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                required
              />
              <Button id="app-mfa-submit" type="submit" block loading={submitting}>
                Activar
              </Button>
            </form>
          </>
        )}
      </div>
    </>
  )
}
