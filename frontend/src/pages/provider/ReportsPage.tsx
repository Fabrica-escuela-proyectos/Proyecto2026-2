import type { FormEvent } from 'react'
import { useState } from 'react'
import { reportsApi } from '../../api/endpoints'
import { BarList, DailyOccupancy } from '../../components/Charts'
import { Button, EmptyState, ErrorMessage, Loading, PageHeader, StatCard, TextField } from '../../components/ui'
import { addDays, formatCop, formatDate, formatMinutes, formatPercent, todayInBogota } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { useBusinessId } from './useBusiness'
import { CalendarCheck, CalendarX2, CheckCircle2, Gauge } from 'lucide-react'

const originLabels: Record<string, string> = {
  CLIENTE: 'Por el cliente',
  PROVEEDOR: 'Por el negocio',
  RECURSO_NO_DISPONIBLE: 'Recurso no disponible',
  SERVICIO_NO_DISPONIBLE: 'Servicio no disponible',
  ELIMINACION_CUENTA: 'Cuenta eliminada',
}

export function ReportsPage() {
  const businessId = useBusinessId()
  const today = todayInBogota()
  const [draft, setDraft] = useState({ from: addDays(today, -29), to: today })
  const [period, setPeriod] = useState(draft)
  const [groupBy, setGroupBy] = useState<'DAY' | 'WEEK'>('DAY')

  const { data, error, loading } = useAsync(async () => {
    const [status, resources, occupancy, top, value] = await Promise.all([
      reportsApi.bookingsByStatus(businessId, period),
      reportsApi.resourceOccupancy(businessId, period),
      reportsApi.businessOccupancy(businessId, period, groupBy),
      reportsApi.topServices(businessId, period),
      reportsApi.bookingValue(businessId, period),
    ])
    return { status, resources, occupancy, top, value }
  }, [businessId, period, groupBy])

  const apply = (event: FormEvent) => {
    event.preventDefault()
    setPeriod(draft)
  }

  return (
    <div id="app-page-reports" className="form" style={{ gap: 24 }}>
      <PageHeader title="Reportes" description="Ocupación y uso de tus servicios en el periodo elegido." />
      <form id="app-report-filters" className="card toolbar" onSubmit={apply}>
        <TextField id="app-report-from" label="Desde" type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
        <TextField id="app-report-to" label="Hasta" type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
        <Button id="app-report-apply" type="submit">
          Consultar
        </Button>
      </form>
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {data && (
        <>
          <div className="grid grid-4">
            <StatCard id="app-report-confirmed" label="Confirmadas" value={data.status.confirmed} icon={<CalendarCheck size={16} />} />
            <StatCard id="app-report-completed" label="Completadas" value={data.status.completed} tone="success" icon={<CheckCircle2 size={16} />} />
            <StatCard id="app-report-cancelled" label="Canceladas" value={data.status.cancelled} tone="danger" icon={<CalendarX2 size={16} />} />
            <StatCard
              id="app-report-occupancy"
              label="Ocupación general"
              value={formatPercent(data.occupancy.occupancyPercent)}
              tone="warning"
              icon={<Gauge size={16} />}
            />
          </div>
          {data.status.message && <p className="muted small">{data.status.message}</p>}

          <section id="app-report-business-occupancy" className="card">
            <div className="card-header">
              <div>
                <h2>Ocupación del negocio</h2>
                <p>
                  {data.occupancy.highestDemand
                    ? `Mayor demanda: ${formatDate(data.occupancy.highestDemand.start)} (${formatPercent(
                        data.occupancy.highestDemand.occupancyPercent,
                      )}).`
                    : data.occupancy.message}
                </p>
              </div>
              <div className="tabs" role="tablist">
                <button id="app-report-group-day" type="button" className={`tab${groupBy === 'DAY' ? ' active' : ''}`} onClick={() => setGroupBy('DAY')}>
                  Por día
                </button>
                <button id="app-report-group-week" type="button" className={`tab${groupBy === 'WEEK' ? ' active' : ''}`} onClick={() => setGroupBy('WEEK')}>
                  Por semana
                </button>
              </div>
            </div>
            {groupBy === 'DAY' ? (
              <DailyOccupancy id="app-report-daily" periods={data.occupancy.periods} />
            ) : (
              <BarList
                id="app-report-weekly"
                rows={data.occupancy.periods.map((p) => ({
                  key: p.start,
                  label: `${formatDate(p.start, { year: undefined, weekday: undefined })} – ${formatDate(p.end, { year: undefined, weekday: undefined })}`,
                  value: p.occupancyPercent,
                  display: formatPercent(p.occupancyPercent),
                }))}
              />
            )}
          </section>

          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <section id="app-report-resource-occupancy" className="card">
              <div className="card-header">
                <div>
                  <h2>Ocupación por recurso</h2>
                  <p>Tiempo reservado sobre el horario disponible.</p>
                </div>
              </div>
              {data.resources.resources.length === 0 ? (
                <EmptyState title="Sin recursos activos" description={data.resources.message} />
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Recurso</th>
                        <th>Disponible</th>
                        <th>Reservado</th>
                        <th>Uso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.resources.resources.map((r) => (
                        <tr key={r.resourceId} id={`app-report-resource-${r.resourceId}`}>
                          <td className="app-report-resource-name">{r.name}</td>
                          <td>{formatMinutes(r.availableMinutes)}</td>
                          <td>{formatMinutes(r.bookedMinutes)}</td>
                          <td className="app-report-resource-percent">
                            <strong>{r.occupancyPercent === null ? 'Sin horario' : formatPercent(r.occupancyPercent)}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section id="app-report-top-services" className="card">
              <div className="card-header">
                <div>
                  <h2>Servicios más reservados</h2>
                  <p>Reservas confirmadas y completadas.</p>
                </div>
              </div>
              {data.top.services.length === 0 ? (
                <EmptyState title="Sin reservas en el periodo" description={data.top.message} />
              ) : (
                <BarList
                  id="app-report-top-services-chart"
                  rows={data.top.services.map((s) => ({
                    key: s.serviceId ?? s.serviceName,
                    label: s.serviceName,
                    value: s.bookings,
                    display: String(s.bookings),
                  }))}
                />
              )}
            </section>
          </div>

          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <section id="app-report-value" className="card">
              <div className="card-header">
                <div>
                  <h2>Valor de las reservas</h2>
                  <p>{data.value.note}</p>
                </div>
              </div>
              <dl className="summary-list">
                <dt>Completadas</dt>
                <dd id="app-report-value-completed">{formatCop(data.value.completedValue)}</dd>
                <dt>Confirmadas</dt>
                <dd id="app-report-value-confirmed">{formatCop(data.value.confirmedValue)}</dd>
                <dt>Total</dt>
                <dd id="app-report-value-total">{formatCop(data.value.totalValue)}</dd>
                <dt>Canceladas</dt>
                <dd className="muted">{formatCop(data.value.cancelledValue)}</dd>
              </dl>
            </section>
            <section id="app-report-cancellations" className="card">
              <div className="card-header">
                <div>
                  <h2>Cancelaciones por origen</h2>
                  <p>Quién canceló en el periodo.</p>
                </div>
              </div>
              {Object.keys(data.status.cancelledByOrigin).length === 0 ? (
                <p className="muted small">No hubo cancelaciones.</p>
              ) : (
                <BarList
                  id="app-report-cancellations-chart"
                  rows={Object.entries(data.status.cancelledByOrigin).map(([origin, count]) => ({
                    key: origin,
                    label: originLabels[origin] ?? origin,
                    value: count,
                    display: String(count),
                  }))}
                />
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
