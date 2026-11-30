import { CalendarCheck, CalendarX2, CheckCircle2, Gauge, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { bookingsApi, reportsApi } from '../../api/endpoints'
import { useAuth } from '../../auth/AuthContext'
import { BarList } from '../../components/Charts'
import { EmptyState, ErrorMessage, Loading, PageHeader, StatCard, StatusBadge } from '../../components/ui'
import { addDays, formatCop, formatDate, formatPercent, todayInBogota } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { useBusinessId } from './useBusiness'

export function ProviderDashboard() {
  const { session } = useAuth()
  const businessId = useBusinessId()
  const today = todayInBogota()

  // el periodo por defecto de los reportes son los ultimos 30 dias; la agenda mira la proxima semana
  const { data, error, loading } = useAsync(async () => {
    const [status, occupancy, top, value, upcoming] = await Promise.all([
      reportsApi.bookingsByStatus(businessId, {}),
      reportsApi.resourceOccupancy(businessId, {}),
      reportsApi.topServices(businessId, {}),
      reportsApi.bookingValue(businessId, {}),
      bookingsApi.ofBusiness(businessId, { from: today, to: addDays(today, 7), status: 'CONFIRMADA', size: 6 }),
    ])
    return { status, occupancy, top, value, upcoming }
  }, [businessId])

  return (
    <div id="app-page-dashboard" className="form" style={{ gap: 24 }}>
      <PageHeader
        title={session?.businessName ?? 'Mi negocio'}
        description="Indicadores de los últimos 30 días."
        actions={
          <Link className="btn btn-secondary" to="/provider/reports">
            Ver reportes
          </Link>
        }
      />
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {data && (
        <>
          <div className="grid grid-4">
            <StatCard id="app-stat-confirmed" label="Confirmadas" value={data.status.confirmed} icon={<CalendarCheck size={16} />} />
            <StatCard
              id="app-stat-completed"
              label="Completadas"
              value={data.status.completed}
              tone="success"
              icon={<CheckCircle2 size={16} />}
            />
            <StatCard
              id="app-stat-cancelled"
              label="Canceladas"
              value={data.status.cancelled}
              tone="danger"
              icon={<CalendarX2 size={16} />}
            />
            <StatCard
              id="app-stat-occupancy"
              label="Ocupación"
              value={formatPercent(data.occupancy.occupancyPercent)}
              tone="warning"
              hint="Sobre el horario de los recursos activos"
              icon={<Gauge size={16} />}
            />
          </div>

          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <section id="app-upcoming-bookings" className="card">
              <div className="card-header">
                <div>
                  <h2>Próximas citas</h2>
                  <p>Confirmadas en los próximos 7 días.</p>
                </div>
                <Link to="/provider/agenda">Ir a la agenda</Link>
              </div>
              {data.upcoming.items.length === 0 ? (
                <EmptyState title="Sin citas en los próximos días" description={data.upcoming.message} />
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <tbody>
                      {data.upcoming.items.map((booking) => (
                        <tr key={booking.id}>
                          <td>
                            <strong>{formatDate(booking.date, { year: undefined })}</strong>
                            <div className="small muted">
                              {booking.startTime} – {booking.endTime}
                            </div>
                          </td>
                          <td>
                            {booking.serviceName}
                            <div className="small muted">{booking.clientName}</div>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <StatusBadge status={booking.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section id="app-top-services" className="card">
              <div className="card-header">
                <div>
                  <h2>Servicios más reservados</h2>
                  <p>Confirmadas y completadas.</p>
                </div>
              </div>
              {data.top.services.length === 0 ? (
                <EmptyState title="Aún no hay reservas" description={data.top.message} />
              ) : (
                <BarList
                  id="app-top-services-chart"
                  rows={data.top.services.slice(0, 5).map((s) => ({
                    key: s.serviceId ?? s.serviceName,
                    label: s.serviceName,
                    value: s.bookings,
                    display: String(s.bookings),
                  }))}
                />
              )}
            </section>
          </div>

          <section id="app-booking-value" className="card">
            <div className="card-header">
              <div>
                <h2>
                  <Wallet size={18} style={{ verticalAlign: '-3px' }} /> Valor de las reservas
                </h2>
                <p>{data.value.note}</p>
              </div>
            </div>
            <div className="grid grid-3">
              <div className="stat">
                <span className="stat-label">Realizado (completadas)</span>
                <span id="app-value-completed" className="stat-value">
                  {formatCop(data.value.completedValue)}
                </span>
              </div>
              <div className="stat">
                <span className="stat-label">Comprometido (confirmadas)</span>
                <span id="app-value-confirmed" className="stat-value">
                  {formatCop(data.value.confirmedValue)}
                </span>
              </div>
              <div className="stat">
                <span className="stat-label">Cancelado</span>
                <span id="app-value-cancelled" className="stat-value muted">
                  {formatCop(data.value.cancelledValue)}
                </span>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
