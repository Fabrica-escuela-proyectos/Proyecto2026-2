import { Building2, CalendarCheck, CalendarX2, CheckCircle2, Gauge } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { reportsApi } from '../../api/endpoints'
import { Alert, Button, ErrorMessage, Loading, PageHeader, StatCard, TextField } from '../../components/ui'
import { addDays, formatMinutes, formatPercent, todayInBogota } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'

export function AdminDashboard() {
  const today = todayInBogota()
  const [draft, setDraft] = useState({ from: addDays(today, -29), to: today })
  const [period, setPeriod] = useState(draft)
  const { data, error, loading } = useAsync(() => reportsApi.platformSummary(period), [period])

  const apply = (event: FormEvent) => {
    event.preventDefault()
    setPeriod(draft)
  }

  return (
    <div id="app-page-dashboard" className="form" style={{ gap: 24 }}>
      <PageHeader title="Resumen de la plataforma" description="Negocios activos, reservas por estado y ocupación general." />
      <form id="app-summary-filters" className="card toolbar" onSubmit={apply}>
        <TextField id="app-summary-from" label="Desde" type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
        <TextField id="app-summary-to" label="Hasta" type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
        <Button id="app-summary-apply" type="submit">
          Consultar
        </Button>
      </form>
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {data && (
        <>
          {data.message && <Alert tone="info">{data.message}</Alert>}
          <div className="grid grid-3">
            <StatCard
              id="app-summary-businesses"
              label="Negocios activos"
              value={data.activeBusinesses}
              hint="Con el proveedor habilitado"
              icon={<Building2 size={16} />}
            />
            <StatCard
              id="app-summary-occupancy"
              label="Ocupación general"
              value={formatPercent(data.occupancyPercent)}
              tone="warning"
              hint={`${formatMinutes(data.bookedMinutes)} reservadas de ${formatMinutes(data.availableMinutes)}`}
              icon={<Gauge size={16} />}
            />
            <StatCard id="app-summary-total" label="Reservas del periodo" value={data.totalBookings} icon={<CalendarCheck size={16} />} />
          </div>
          <div className="grid grid-3">
            <StatCard id="app-summary-confirmed" label="Confirmadas" value={data.confirmed} icon={<CalendarCheck size={16} />} />
            <StatCard id="app-summary-completed" label="Completadas" value={data.completed} tone="success" icon={<CheckCircle2 size={16} />} />
            <StatCard id="app-summary-cancelled" label="Canceladas" value={data.cancelled} tone="danger" icon={<CalendarX2 size={16} />} />
          </div>
        </>
      )}
    </div>
  )
}
