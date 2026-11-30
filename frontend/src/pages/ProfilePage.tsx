import { useAuth } from '../auth/AuthContext'
import { PageHeader } from '../components/ui'
import { formatDate, roleLabels } from '../lib/format'

export function ProfilePage() {
  const { session } = useAuth()
  if (!session) return null
  const { user } = session
  return (
    <div id="app-page-profile" className="form" style={{ gap: 24 }}>
      <PageHeader title="Mi perfil" description="Datos de tu cuenta en la plataforma." />
      <section className="card" style={{ maxWidth: 640 }}>
        <dl id="app-profile" className="summary-list">
          <dt>Nombre</dt>
          <dd id="app-profile-name">{user.fullName}</dd>
          <dt>Correo</dt>
          <dd id="app-profile-email">{user.email}</dd>
          <dt>Celular</dt>
          <dd id="app-profile-cellphone">{user.cellphone}</dd>
          <dt>Rol</dt>
          <dd id="app-profile-role">{roleLabels[user.role]}</dd>
          {session.businessName && (
            <>
              <dt>Negocio</dt>
              <dd id="app-profile-business">{session.businessName}</dd>
            </>
          )}
          <dt>Miembro desde</dt>
          <dd>{formatDate(user.createdAt.slice(0, 10))}</dd>
        </dl>
      </section>
    </div>
  )
}
