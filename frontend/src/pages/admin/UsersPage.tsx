import { Search } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { accountsApi } from '../../api/endpoints'
import type { Role, UserResponse } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { Alert, Button, ErrorMessage, Modal, PageHeader, SelectField, SuccessMessage, TextField } from '../../components/ui'
import { formatDate, roleLabels } from '../../lib/format'

type Action = { kind: 'role'; role: Role } | { kind: 'delete' }

export function UsersPage() {
  const { session } = useAuth()
  const [userId, setUserId] = useState('')
  const [user, setUser] = useState<UserResponse | null>(null)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [newRole, setNewRole] = useState<Role>('CLIENTE')
  const [action, setAction] = useState<Action | null>(null)
  const [mfaCode, setMfaCode] = useState('')
  const [working, setWorking] = useState(false)
  const [actionError, setActionError] = useState<unknown>(null)
  const [notice, setNotice] = useState('')

  const search = async (event: FormEvent) => {
    event.preventDefault()
    setSearching(true)
    setError(null)
    setNotice('')
    setUser(null)
    try {
      const found = await accountsApi.user(userId.trim())
      setUser(found)
      setNewRole(found.role)
    } catch (err) {
      setError(err)
    } finally {
      setSearching(false)
    }
  }

  // cambiar rol o eliminar son operaciones sensibles: el backend exige el codigo MFA vigente en cada una
  const run = async () => {
    if (!user || !action) return
    setWorking(true)
    setActionError(null)
    try {
      if (action.kind === 'role') {
        const result = await accountsApi.changeRole(user.id, action.role, mfaCode.trim())
        setUser({ ...user, role: result.role })
        setNotice(`El rol de ${user.email} ahora es ${roleLabels[result.role]}.`)
      } else {
        await accountsApi.deleteUser(user.id, mfaCode.trim())
        setNotice(`La cuenta ${user.email} fue eliminada.`)
        setUser(null)
      }
      setAction(null)
      setMfaCode('')
    } catch (err) {
      setActionError(err)
    } finally {
      setWorking(false)
    }
  }

  const isSelf = user?.id === session?.user.id

  return (
    <div id="app-page-users" className="form" style={{ gap: 24 }}>
      <PageHeader title="Usuarios" description="Consulta una cuenta por su identificador para revisar o cambiar su rol." />
      <Alert tone="info">
        La API todavía no ofrece un listado de usuarios: la búsqueda es por id (lo muestran el registro y las respuestas de la API).
      </Alert>
      <form id="app-user-search-form" className="card toolbar" onSubmit={search}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <TextField
            id="app-user-search-id"
            label="Id del usuario"
            placeholder="00000000-0000-0000-0000-000000000000"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
        </div>
        <Button id="app-user-search-submit" type="submit" loading={searching} disabled={!userId.trim()}>
          <Search size={16} /> Buscar
        </Button>
      </form>
      <SuccessMessage>{notice}</SuccessMessage>
      <ErrorMessage error={error} />
      {user && (
        <section id="app-user-detail" className="card">
          <div className="card-header">
            <div>
              <h2 id="app-user-detail-name">{user.fullName}</h2>
              <p>{user.email}</p>
            </div>
            <span className={`badge ${user.enabled ? 'badge-completada' : 'badge-neutral'}`}>
              {user.enabled ? 'Habilitada' : 'Deshabilitada'}
            </span>
          </div>
          <dl className="summary-list" style={{ marginBottom: 16 }}>
            <dt>Rol</dt>
            <dd id="app-user-detail-role">{roleLabels[user.role]}</dd>
            <dt>Celular</dt>
            <dd>{user.cellphone}</dd>
            <dt>Creada</dt>
            <dd>{formatDate(user.createdAt.slice(0, 10))}</dd>
          </dl>
          {isSelf ? (
            <p className="muted small">No puedes cambiar tu propio rol ni eliminar tu cuenta desde aquí.</p>
          ) : (
            <div className="toolbar">
              <SelectField id="app-user-role" label="Nuevo rol" value={newRole} onChange={(e) => setNewRole(e.target.value as Role)}>
                <option value="CLIENTE">Cliente</option>
                <option value="PROVEEDOR">Proveedor</option>
                <option value="ADMINISTRADOR">Administrador</option>
              </SelectField>
              <Button
                id="app-user-role-submit"
                variant="secondary"
                disabled={newRole === user.role}
                onClick={() => setAction({ kind: 'role', role: newRole })}
              >
                Cambiar rol
              </Button>
              <Button id="app-user-delete" variant="danger" onClick={() => setAction({ kind: 'delete' })}>
                Eliminar cuenta
              </Button>
            </div>
          )}
        </section>
      )}
      {action && user && (
        <Modal
          title={action.kind === 'role' ? 'Confirmar cambio de rol' : 'Eliminar cuenta'}
          onClose={() => setAction(null)}
          footer={
            <>
              <Button id="app-confirm-cancel" variant="secondary" onClick={() => setAction(null)}>
                Volver
              </Button>
              <Button
                id="app-confirm-accept"
                variant={action.kind === 'delete' ? 'danger' : 'primary'}
                loading={working}
                disabled={!mfaCode.trim()}
                onClick={run}
              >
                Confirmar
              </Button>
            </>
          }
        >
          <p>
            {action.kind === 'role'
              ? `${user.email} pasará a ser ${roleLabels[action.role]}.`
              : `Se eliminará ${user.email} y se cancelarán sus reservas futuras.`}
          </p>
          <ErrorMessage error={actionError} id="app-confirm-error" />
          <TextField
            id="app-confirm-mfa-code"
            label="Código de verificación"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={mfaCode}
            onChange={(e) => setMfaCode(e.target.value)}
          />
        </Modal>
      )}
    </div>
  )
}
