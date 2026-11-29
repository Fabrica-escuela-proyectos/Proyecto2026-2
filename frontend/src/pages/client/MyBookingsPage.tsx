import { CalendarX2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { bookingsApi } from '../../api/endpoints'
import type { BookingItem, BookingStatus } from '../../api/types'
import { Button, EmptyState, ErrorMessage, Loading, Modal, PageHeader, StatusBadge, SuccessMessage } from '../../components/ui'
import { formatCop, formatDate } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'

const filters: { id: string; label: string; status?: BookingStatus }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'confirmed', label: 'Confirmadas', status: 'CONFIRMADA' },
  { id: 'completed', label: 'Completadas', status: 'COMPLETADA' },
  { id: 'cancelled', label: 'Canceladas', status: 'CANCELADA' },
]

export function MyBookingsPage() {
  const [filter, setFilter] = useState(filters[0])
  const [page, setPage] = useState(0)
  const { data, error, loading, reload } = useAsync(() => bookingsApi.mine(filter.status, page, 20), [filter, page])
  const [toCancel, setToCancel] = useState<BookingItem | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [actionError, setActionError] = useState<unknown>(null)
  const [notice, setNotice] = useState('')

  const cancel = async () => {
    if (!toCancel) return
    setCancelling(true)
    setActionError(null)
    try {
      await bookingsApi.cancel(toCancel.id)
      setNotice('La reserva quedó cancelada y el horario volvió a estar disponible.')
      reload()
    } catch (err) {
      setActionError(
        err instanceof ApiError && err.status === 409 ? new Error(err.message || 'Esta reserva ya no se puede cancelar.') : err,
      )
    } finally {
      setCancelling(false)
      setToCancel(null)
    }
  }

  return (
    <div id="app-page-bookings" className="form" style={{ gap: 24 }}>
      <PageHeader
        title="Mis reservas"
        description="Historial de tus citas y su estado."
        actions={
          <Link className="btn btn-primary" to="/client/catalog">
            Nueva reserva
          </Link>
        }
      />
      <SuccessMessage>{notice}</SuccessMessage>
      <ErrorMessage error={actionError} />
      <div id="app-booking-filters" className="tabs" role="tablist">
        {filters.map((item) => (
          <button
            key={item.id}
            id={`app-booking-filter-${item.id}`}
            type="button"
            role="tab"
            aria-selected={filter.id === item.id}
            className={`tab${filter.id === item.id ? ' active' : ''}`}
            onClick={() => {
              setFilter(item)
              setPage(0)
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <section className="card">
        <ErrorMessage error={error} />
        {loading && <Loading />}
        {data && data.items.length === 0 && (
          <EmptyState
            title="No hay reservas en esta vista"
            description={data.message ?? 'Cuando reserves un servicio aparecerá aquí.'}
            icon={<CalendarX2 size={22} />}
          />
        )}
        {data && data.items.length > 0 && (
          <div className="table-wrap">
            <table id="app-booking-history" className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Servicio</th>
                  <th>Negocio</th>
                  <th>Valor</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.items.map((booking) => (
                  <tr key={booking.id} id={`app-booking-row-${booking.id}`} data-booking-id={booking.id}>
                    <td>{formatDate(booking.date)}</td>
                    <td className="app-booking-time">
                      {booking.startTime} – {booking.endTime}
                    </td>
                    <td className="app-booking-service-name">{booking.serviceName}</td>
                    <td>{booking.businessName}</td>
                    <td>{formatCop(booking.priceCop)}</td>
                    <td>
                      <StatusBadge id={`app-booking-status-${booking.id}`} status={booking.status} />
                      {booking.cancelReason && <div className="small muted">{booking.cancelReason}</div>}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {booking.status === 'CONFIRMADA' && (
                        <Button
                          id={`app-booking-cancel-${booking.id}`}
                          variant="ghost"
                          size="sm"
                          onClick={() => setToCancel(booking)}
                        >
                          Cancelar
                        </Button>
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
          title="¿Cancelar esta reserva?"
          onClose={() => setToCancel(null)}
          footer={
            <>
              <Button id="app-confirm-cancel" variant="secondary" onClick={() => setToCancel(null)}>
                Mantener
              </Button>
              <Button id="app-confirm-accept" variant="danger" loading={cancelling} onClick={cancel}>
                Sí, cancelar
              </Button>
            </>
          }
        >
          <p>
            {toCancel.serviceName} en {toCancel.businessName}, el {formatDate(toCancel.date)} a las {toCancel.startTime}. Las
            cancelaciones se permiten hasta 1 hora antes de la cita.
          </p>
        </Modal>
      )}
    </div>
  )
}
