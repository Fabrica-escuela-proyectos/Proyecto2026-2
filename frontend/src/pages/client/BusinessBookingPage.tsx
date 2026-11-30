import { ArrowLeft, CalendarCheck, Clock3, MapPin, Phone, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { bookingsApi, catalogApi } from '../../api/endpoints'
import type { BookingItem, ServiceAvailability, ServiceItem, Slot } from '../../api/types'
import {
  Alert,
  Button,
  EmptyState,
  ErrorMessage,
  Loading,
  Modal,
  PageHeader,
  SelectField,
  SuccessMessage,
  TextField,
} from '../../components/ui'
import { formatCop, formatDate, formatMinutes, todayInBogota } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'

const slotKey = (slot: Slot) => slot.start.replace(':', '')

export function BusinessBookingPage() {
  const { businessId = '' } = useParams()
  const business = useAsync(() => catalogApi.business(businessId), [businessId])
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState(todayInBogota())
  const [availability, setAvailability] = useState<ServiceAvailability | null>(null)
  const [availabilityError, setAvailabilityError] = useState<unknown>(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [slot, setSlot] = useState<Slot | null>(null)
  const [resourceId, setResourceId] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState<unknown>(null)
  const [created, setCreated] = useState<BookingItem | null>(null)
  const [refresh, setRefresh] = useState(0)

  const services = business.data?.services ?? []
  const service: ServiceItem | undefined = services.find((s) => s.id === serviceId)

  useEffect(() => {
    if (!serviceId || !date) {
      setAvailability(null)
      return
    }
    let current = true
    setLoadingSlots(true)
    setAvailabilityError(null)
    setSlot(null)
    setResourceId('')
    catalogApi
      .availability(serviceId, date)
      .then((response) => current && setAvailability(response))
      .catch((err) => current && setAvailabilityError(err))
      .finally(() => current && setLoadingSlots(false))
    return () => {
      current = false
    }
  }, [serviceId, date, refresh])

  const chooseService = (id: string) => {
    setServiceId(id)
    setCreated(null)
    setBookingError(null)
  }

  const book = async () => {
    if (!service || !slot) return
    setSubmitting(true)
    setBookingError(null)
    try {
      const booking = await bookingsApi.create({
        serviceId: service.id,
        date,
        startTime: slot.start,
        endTime: slot.end,
        resourceId: resourceId || undefined,
      })
      setCreated(booking)
      setConfirming(false)
      // el horario recien tomado ya no debe ofrecerse
      setRefresh((n) => n + 1)
    } catch (err) {
      setBookingError(err)
      setConfirming(false)
      // si otro cliente tomo el horario primero, se recargan los horarios libres
      setRefresh((n) => n + 1)
    } finally {
      setSubmitting(false)
    }
  }

  if (business.loading) return <Loading />
  if (business.error) return <ErrorMessage error={business.error} />
  const detail = business.data!

  return (
    <div id="app-page-booking" className="form" style={{ gap: 24 }}>
      <Link to="/client/catalog" className="small" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <ArrowLeft size={14} /> Volver a los negocios
      </Link>
      <PageHeader id="app-business-detail" title={detail.name} description={detail.description ?? undefined} />
      <div className="meta">
        {detail.address && (
          <span id="app-business-address">
            <MapPin size={14} /> {detail.address}
          </span>
        )}
        {detail.phone && (
          <span id="app-business-phone">
            <Phone size={14} /> {detail.phone}
          </span>
        )}
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Servicios</h2>
              <p>Elige el servicio que quieres reservar.</p>
            </div>
          </div>
          {services.length === 0 ? (
            <EmptyState title="Este negocio aún no tiene servicios" description={detail.message} />
          ) : (
            <div id="app-service-list" className="service-list">
              {services.map((item) => (
                <div
                  key={item.id}
                  id={`app-service-card-${item.id}`}
                  className={`service-row${item.id === serviceId ? ' selected' : ''}`}
                >
                  <div>
                    <h3 className="app-service-name">{item.name}</h3>
                    {item.description && <p className="small muted">{item.description}</p>}
                    <div className="meta" style={{ marginTop: 6 }}>
                      <span className="app-service-duration">
                        <Clock3 size={14} /> {formatMinutes(item.durationMinutes)}
                      </span>
                      <span className="app-service-price">
                        <Wallet size={14} /> {formatCop(item.priceCop)}
                      </span>
                    </div>
                  </div>
                  <Button
                    id={`app-service-select-${item.id}`}
                    variant={item.id === serviceId ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => chooseService(item.id)}
                  >
                    {item.id === serviceId ? 'Seleccionado' : 'Elegir'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>Tu reserva</h2>
              <p>Consulta los horarios libres y confirma.</p>
            </div>
          </div>
          <form id="app-booking-form" className="form" onSubmit={(event) => event.preventDefault()}>
            {created && (
              <SuccessMessage>
                Reserva confirmada para el <strong>{formatDate(created.date)}</strong> a las{' '}
                <strong id="app-booking-confirmed-time">{created.startTime}</strong>.{' '}
                <Link id="app-booking-go-history" to="/client/bookings">
                  Ver mis reservas
                </Link>
              </SuccessMessage>
            )}
            <ErrorMessage error={bookingError} />
            <SelectField
              id="app-booking-service"
              label="Servicio"
              value={serviceId}
              onChange={(event) => chooseService(event.target.value)}
            >
              <option value="">Selecciona un servicio</option>
              {services.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </SelectField>
            <TextField
              id="app-booking-date"
              label="Fecha"
              type="date"
              min={todayInBogota()}
              value={date}
              onChange={(event) => {
                setDate(event.target.value)
                setCreated(null)
              }}
            />

            {serviceId && (
              <div id="app-calendar" className="field">
                <label>Horarios disponibles</label>
                {loadingSlots && <Loading label="Buscando horarios…" />}
                <ErrorMessage id="app-availability-error" error={availabilityError} />
                {!loadingSlots && availability && availability.slots.length === 0 && (
                  <EmptyState
                    id="app-no-slots"
                    title="No hay horarios libres"
                    description={availability.message ?? 'Prueba con otra fecha.'}
                  />
                )}
                {!loadingSlots && availability && availability.slots.length > 0 && (
                  <div id="app-available-slots" className="slots" role="listbox" aria-label="Horarios libres">
                    {availability.slots.map((item) => (
                      <button
                        key={item.start}
                        id={`app-available-slot-${slotKey(item)}`}
                        type="button"
                        role="option"
                        aria-selected={slot?.start === item.start}
                        className={`slot${slot?.start === item.start ? ' selected' : ''}`}
                        onClick={() => {
                          setSlot(item)
                          setResourceId('')
                        }}
                      >
                        {item.start}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {slot && slot.resources.length > 1 && (
              <SelectField
                id="app-booking-provider"
                label="Recurso o profesional"
                hint="Si no eliges, se asigna uno libre."
                value={resourceId}
                onChange={(event) => setResourceId(event.target.value)}
              >
                <option value="">Cualquiera disponible</option>
                {slot.resources.map((resource) => (
                  <option key={resource.id} value={resource.id}>
                    {resource.name}
                  </option>
                ))}
              </SelectField>
            )}

            {service && slot && (
              <Alert tone="info">
                {service.name} · {formatDate(date)} · {slot.start} – {slot.end} · {formatCop(service.priceCop)}
              </Alert>
            )}
            <Button id="app-booking-submit" type="button" block disabled={!service || !slot} onClick={() => setConfirming(true)}>
              <CalendarCheck size={16} /> Reservar
            </Button>
          </form>
        </section>
      </div>

      {confirming && service && slot && (
        <Modal
          title="Confirmar reserva"
          onClose={() => setConfirming(false)}
          footer={
            <>
              <Button id="app-confirm-cancel" variant="secondary" onClick={() => setConfirming(false)}>
                Volver
              </Button>
              <Button id="app-confirm-accept" loading={submitting} onClick={book}>
                Confirmar reserva
              </Button>
            </>
          }
        >
          <dl className="summary-list">
            <dt>Negocio</dt>
            <dd>{detail.name}</dd>
            <dt>Servicio</dt>
            <dd>{service.name}</dd>
            <dt>Fecha</dt>
            <dd>{formatDate(date)}</dd>
            <dt>Hora</dt>
            <dd>
              {slot.start} – {slot.end}
            </dd>
            <dt>Valor</dt>
            <dd>{formatCop(service.priceCop)}</dd>
          </dl>
        </Modal>
      )}
    </div>
  )
}
