import { CalendarCheck, CalendarPlus, CalendarX2, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { bookingsApi } from '../../api/endpoints'
import { useAuth } from '../../auth/AuthContext'
import { EmptyState, ErrorMessage, Loading, PageHeader, StatCard, StatusBadge } from '../../components/ui'
import { formatCop, formatDate, todayInBogota } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'

export function ClientDashboard() {
  const { session } = useAuth()
  // los totales salen de la misma consulta de reservas del cliente, filtrada por estado
  const { data, error, loading } = useAsync(async () => {
    const [confirmed, completed, cancelled] = await Promise.all([
      bookingsApi.mine('CONFIRMADA', 0, 50),
      bookingsApi.mine('COMPLETADA', 0, 1),
      bookingsApi.mine('CANCELADA', 0, 1),
    ])
    const today = todayInBogota()
    const upcoming = confirmed.items
      .filter((booking) => booking.date >= today)
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
    return { confirmed, completed, cancelled, upcoming }
  }, [])

  return (
    <div id="app-page-dashboard" className="form" style={{ gap: 24 }}>
      <PageHeader
        title={`Hola, ${session?.user.fullName.split(' ')[0] ?? ''}`}
        description="Este es el resumen de tus reservas."
        actions={
          <Link id="app-dashboard-book" className="btn btn-primary" to="/client/catalog">
            <CalendarPlus size={16} /> Reservar un servicio
          </Link>
        }
      />
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {data && (
        <>
          <div className="grid grid-3">
            <StatCard
              id="app-stat-confirmed"
              label="Confirmadas"
              value={data.confirmed.totalElements}
              icon={<CalendarCheck size={16} />}
            />
            <StatCard
              id="app-stat-completed"
              label="Completadas"
              value={data.completed.totalElements}
              tone="success"
              icon={<CheckCircle2 size={16} />}
            />
            <StatCard
              id="app-stat-cancelled"
              label="Canceladas"
              value={data.cancelled.totalElements}
              tone="danger"
              icon={<CalendarX2 size={16} />}
            />
          </div>
          <section id="app-upcoming-bookings" className="card">
            <div className="card-header">
              <div>
                <h2>Próximas citas</h2>
                <p>Reservas confirmadas desde hoy.</p>
              </div>
              <Link to="/client/bookings">Ver historial</Link>
            </div>
            {data.upcoming.length === 0 ? (
              <EmptyState
                title="No tienes citas próximas"
                description="Cuando reserves un servicio aparecerá aquí."
                action={
                  <Link className="btn btn-secondary" to="/client/catalog">
                    Explorar servicios
                  </Link>
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Servicio</th>
                      <th>Negocio</th>
                      <th>Valor</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.upcoming.slice(0, 5).map((booking) => (
                      <tr key={booking.id} id={`app-upcoming-${booking.id}`}>
                        <td>{formatDate(booking.date)}</td>
                        <td>
                          {booking.startTime} – {booking.endTime}
                        </td>
                        <td>{booking.serviceName}</td>
                        <td>{booking.businessName}</td>
                        <td>{formatCop(booking.priceCop)}</td>
                        <td>
                          <StatusBadge status={booking.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
