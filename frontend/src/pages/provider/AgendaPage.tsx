import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { bookingsApi } from '../../api/endpoints'
import type { BookingStatus, BusinessBookingItem } from '../../api/types'
import {
  Button,
  EmptyState,
  ErrorMessage,
  Loading,
  Modal,
  PageHeader,
  SelectField,
  StatusBadge,
  SuccessMessage,
  TextAreaField,
  TextField,
} from '../../components/ui'
import { addDays, formatCop, formatDate, todayInBogota } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { useBusinessId } from './useBusiness'

export function AgendaPage() {
  const businessId = useBusinessId()
  const today = todayInBogota()
  const [from, setFrom] = useState(addDays(today, -7))
  const [to, setTo] = useState(addDays(today, 30))
  const [status, setStatus] = useState<BookingStatus | ''>('')
  const [page, setPage] = useState(0)
  const { data, error, loading, reload } = useAsync(
    () => bookingsApi.ofBusiness(businessId, { from, to, status: status || undefined, page, size: 20 }),
    [businessId, from, to, status, page],
  )
  const [toCancel, setToCancel] = useState<BusinessBookingItem | null>(null)
  const [reason, setReason] = useState('')
  const [busyId, setBusyId] = useState('')
  const [actionError, setActionError] = useState<unknown>(null)
  const [notice, setNotice] = useState('')

  const complete = async (booking: BusinessBookingItem) => {
    setBusyId(booking.id)
    setActionError(null)
    try {
      await bookingsApi.complete(booking.id)
      setNotice(`La reserva de ${booking.clientName} quedó completada.`)
      reload()
    } catch (err) {
      setActionError(err)
    } finally {
      setBusyId('')
    }
  }

  const cancel = async () => {
    if (!toCancel) return
    setBusyId(toCancel.id)
    setActionError(null)
    try {
      await bookingsApi.cancelAsProvider(toCancel.id, reason.trim())
      setNotice(`La reserva de ${toCancel.clientName} quedó cancelada.`)
      setToCancel(null)
      setReason('')
      reload()
    } catch (err) {
      setActionError(err)
      setToCancel(null)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div id="app-page-agenda" className="form" style={{ gap: 24 }}>
      <PageHeader title="Agenda de reservas" description="Reservas de tu negocio por fecha y estado." />
      <SuccessMessage>{notice}</SuccessMessage>
      <ErrorMessage error={actionError} />
      <section className="card">
        <div id="app-agenda-filters" className="toolbar" style={{ marginBottom: 16 }}>
          <TextField id="app-agenda-from" label="Desde" type="date" value={from} onChange={(e) => (setFrom(e.target.value), setPage(0))} />
          <TextField id="app-agenda-to" label="Hasta" type="date" value={to} onChange={(e) => (setTo(e.target.value), setPage(0))} />
          <SelectField
            id="app-agenda-status"
            label="Estado"
            value={status}
            onChange={(e) => (setStatus(e.target.value as BookingStatus | ''), setPage(0))}
          >
            <option value="">Todos</option>
            <option value="CONFIRMADA">Confirmadas</option>
            <option value="COMPLETADA">Completadas</option>
            <option value="CANCELADA">Canceladas</option>
          </SelectField>
        </div>
        <ErrorMessage error={error} />
        {loading && <Loading />}
        {data && data.items.length === 0 && (
          <EmptyState icon={<CalendarDays size={22} />} title="No hay reservas en este periodo" description={data.message} />
        )}
        {data && data.items.length > 0 && (
          <div className="table-wrap">
            <table id="app-agenda-list" className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Cliente</th>
                  <th>Servicio</th>
                  <th>Recurso</th>
                  <th>Valor</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.items.map((booking) => (
                  <tr key={booking.id} id={`app-agenda-row-${booking.id}`}>
                    <td>{formatDate(booking.date)}</td>
                    <td>
                      {booking.startTime} – {booking.endTime}
                    </td>
                    <td>
                      {booking.clientName}
                      {booking.clientEmail && <div className="small muted">{booking.clientEmail}</div>}
                    </td>
                    <td>{booking.serviceName}</td>
                    <td>{booking.resourceName ?? '—'}</td>
                    <td>{formatCop(booking.priceCop)}</td>
                    <td>
                      <StatusBadge id={`app-agenda-status-${booking.id}`} status={booking.status} />
                      {booking.cancelReason && <div className="small muted">{booking.cancelReason}</div>}
                    </td>
                    <td>
                      {booking.status === 'CONFIRMADA' && (
                        <div className="actions end">
                          <Button
                            id={`app-agenda-complete-${booking.id}`}
                            variant="secondary"
                            size="sm"
                            loading={busyId === booking.id}
                            onClick={() => complete(booking)}
                          >
                            Completar
                          </Button>
                          <Button id={`app-agenda-cancel-${booking.id}`} variant="ghost" size="sm" onClick={() => setToCancel(booking)}>
                            Cancelar
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.totalPages > 1 && (
          <div className="actions" style={{ justifyContent: 'center', marginTop: 16 }}>
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Anterior
            </Button>
            <span className="muted small">
              Página {data.page + 1} de {data.totalPages}
            </span>
            <Button variant="secondary" size="sm" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>
              Siguiente
            </Button>
          </div>
        )}
      </section>

      {toCancel && (
        <Modal
          title="Cancelar reserva del cliente"
          onClose={() => setToCancel(null)}
          footer={
            <>
              <Button id="app-confirm-cancel" variant="secondary" onClick={() => setToCancel(null)}>
                Volver
              </Button>
              <Button
                id="app-confirm-accept"
                variant="danger"
                loading={busyId === toCancel.id}
                disabled={!reason.trim()}
                onClick={cancel}
              >
                Cancelar reserva
              </Button>
            </>
          }
        >
          <p>
            {toCancel.clientName} · {toCancel.serviceName} · {formatDate(toCancel.date)} {toCancel.startTime}. El cliente recibirá el
            motivo.
          </p>
          <TextAreaField
            id="app-cancel-reason"
            label="Motivo de la cancelación"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            required
          />
        </Modal>
      )}
    </div>
  )
}
