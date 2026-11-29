import { Boxes, Plus, Trash2, X } from 'lucide-react'
import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { resourcesApi } from '../../api/endpoints'
import type { DaySchedule, ResourceResponse, ResourceType } from '../../api/types'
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
import { dayNames, formatDate, todayInBogota } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { useBusinessId } from './useBusiness'

const typeLabels: Record<ResourceType, string> = { SALA: 'Sala', EQUIPO: 'Equipo', PERSONAL: 'Personal' }

export function ResourcesPage() {
  const businessId = useBusinessId()
  const { data, error, loading, reload } = useAsync(() => resourcesApi.list(businessId), [businessId])
  const [selectedId, setSelectedId] = useState('')
  const [editing, setEditing] = useState<ResourceResponse | 'new' | null>(null)
  const [confirm, setConfirm] = useState<{ resource: ResourceResponse; message: string } | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState<unknown>(null)
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    if (data && data.length && !data.some((r) => r.id === selectedId)) setSelectedId(data[0].id)
  }, [data, selectedId])

  const selected = data?.find((r) => r.id === selectedId)

  const done = (message: string) => {
    setNotice(message)
    setActionError(null)
    reload()
  }

  const toggleActive = async (resource: ResourceResponse, confirmed = false) => {
    setBusyId(resource.id)
    setActionError(null)
    try {
      if (resource.active) {
        const result = await resourcesApi.deactivate(resource.id, confirmed)
        setConfirm(null)
        done(
          result.cancelledBookings
            ? `Recurso desactivado. Se cancelaron ${result.cancelledBookings} reservas futuras.`
            : 'Recurso desactivado.',
        )
      } else {
        await resourcesApi.reactivate(resource.id)
        done('Recurso reactivado.')
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'CONFIRMATION_REQUIRED') setConfirm({ resource, message: err.message })
      else setActionError(err)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div id="app-page-calendar" className="form" style={{ gap: 24 }}>
      <PageHeader
        title="Recursos y horarios"
        description="Salas, equipos o personas que atienden, con su horario de atención y sus cierres."
        actions={
          <Button id="app-resource-create" onClick={() => setEditing('new')}>
            <Plus size={16} /> Nuevo recurso
          </Button>
        }
      />
      <SuccessMessage>{notice}</SuccessMessage>
      <ErrorMessage error={actionError} />
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {data && data.length === 0 && (
        <section className="card">
          <EmptyState
            icon={<Boxes size={22} />}
            title="Aún no tienes recursos"
            description="Un recurso con horario es lo que hace que un servicio tenga disponibilidad."
          />
        </section>
      )}
      {data && data.length > 0 && (
        <div className="grid split">
          <section className="card" style={{ padding: 12 }}>
            <div id="app-resource-list" className="form" style={{ gap: 6 }}>
              {data.map((resource) => (
                <button
                  key={resource.id}
                  id={`app-resource-item-${resource.id}`}
                  type="button"
                  className={`service-row${resource.id === selectedId ? ' selected' : ''}`}
                  style={{ cursor: 'pointer', textAlign: 'left' }}
                  onClick={() => setSelectedId(resource.id)}
                >
                  <span>
                    <strong className="app-resource-name">{resource.name}</strong>
                    <div className="small muted">{typeLabels[resource.type]}</div>
                  </span>
                  <span className={`badge ${resource.active ? 'badge-completada' : 'badge-neutral'}`}>
                    {resource.active ? 'Activo' : 'Inactivo'}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {selected && (
            <div className="form" style={{ gap: 16 }}>
              <section id="app-resource-detail" className="card">
                <div className="card-header" style={{ marginBottom: 0 }}>
                  <div>
                    <h2 id="app-resource-detail-name">{selected.name}</h2>
                    <p>
                      {typeLabels[selected.type]} · {selected.active ? 'Activo' : 'Inactivo'}
                    </p>
                  </div>
                  <div className="actions">
                    <Button id="app-resource-edit" variant="secondary" size="sm" onClick={() => setEditing(selected)}>
                      Editar
                    </Button>
                    <Button
                      id={selected.active ? 'app-resource-deactivate' : 'app-resource-reactivate'}
                      variant={selected.active ? 'ghost' : 'secondary'}
                      size="sm"
                      loading={busyId === selected.id}
                      onClick={() => toggleActive(selected)}
                    >
                      {selected.active ? 'Desactivar' : 'Reactivar'}
                    </Button>
                  </div>
                </div>
              </section>
              <ScheduleEditor key={`schedule-${selected.id}`} resourceId={selected.id} />
              <ClosuresPanel key={`closures-${selected.id}`} resourceId={selected.id} />
            </div>
          )}
        </div>
      )}

      {editing && (
        <ResourceForm
          businessId={businessId}
          resource={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(message, id) => {
            setEditing(null)
            if (id) setSelectedId(id)
            done(message)
          }}
        />
      )}
      {confirm && (
        <Modal
          title="Desactivar recurso con reservas"
          onClose={() => setConfirm(null)}
          footer={
            <>
              <Button id="app-confirm-cancel" variant="secondary" onClick={() => setConfirm(null)}>
                Volver
              </Button>
              <Button
                id="app-confirm-accept"
                variant="danger"
                loading={busyId === confirm.resource.id}
                onClick={() => toggleActive(confirm.resource, true)}
              >
                Desactivar y cancelar reservas
              </Button>
            </>
          }
        >
          <p>{confirm.message}</p>
        </Modal>
      )}
    </div>
  )
}

function ResourceForm({
  businessId,
  resource,
  onClose,
  onSaved,
}: {
  businessId: string
  resource: ResourceResponse | null
  onClose: () => void
  onSaved: (message: string, id?: string) => void
}) {
  const [name, setName] = useState(resource?.name ?? '')
  const [type, setType] = useState<ResourceType>(resource?.type ?? 'SALA')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setFieldErrors({})
    try {
      if (resource) {
        await resourcesApi.update(resource.id, { name: name.trim(), type })
        onSaved('Recurso actualizado.')
      } else {
        const created = await resourcesApi.create(businessId, name.trim(), type)
        onSaved('Recurso creado. Define su horario de atención.', created.id)
      }
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fields)
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      id="app-resource-modal"
      title={resource ? 'Editar recurso' : 'Nuevo recurso'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button id="app-resource-save" type="submit" form="app-resource-form" loading={saving}>
            Guardar
          </Button>
        </>
      }
    >
      <form id="app-resource-form" className="form" onSubmit={submit} noValidate>
        <ErrorMessage error={error} id="app-resource-form-error" />
        <TextField
          id="app-resource-form-name"
          label="Nombre"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldErrors.name}
          required
        />
        <SelectField
          id="app-resource-form-type"
          label="Tipo"
          value={type}
          onChange={(event) => setType(event.target.value as ResourceType)}
          error={fieldErrors.type}
        >
          <option value="SALA">Sala</option>
          <option value="EQUIPO">Equipo</option>
          <option value="PERSONAL">Personal</option>
        </SelectField>
      </form>
    </Modal>
  )
}

function ScheduleEditor({ resourceId }: { resourceId: string }) {
  const { data, error, loading } = useAsync(() => resourcesApi.schedule(resourceId), [resourceId])
  const [days, setDays] = useState<DaySchedule[] | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<unknown>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!data) return
    setDays(
      [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({
        dayOfWeek,
        ranges: data.days.find((d) => d.dayOfWeek === dayOfWeek)?.ranges ?? [],
      })),
    )
  }, [data])

  const update = (dayOfWeek: number, change: (ranges: DaySchedule['ranges']) => DaySchedule['ranges']) => {
    setSaved(false)
    setDays((current) => current?.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, ranges: change(d.ranges) } : d)) ?? null)
  }

  const copyMondayToWeekdays = () => {
    if (!days) return
    const monday = days[0].ranges
    setSaved(false)
    setDays(days.map((d) => (d.dayOfWeek <= 5 ? { ...d, ranges: monday.map((r) => ({ ...r })) } : d)))
  }

  const save = async () => {
    if (!days) return
    setSaving(true)
    setSaveError(null)
    setFieldErrors({})
    try {
      await resourcesApi.setSchedule(resourceId, days)
      setSaved(true)
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fields)
      setSaveError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section id="app-schedule" className="card">
      <div className="card-header">
        <div>
          <h2>Horario de atención</h2>
          <p>Rangos por día en hora de Bogotá. Un día sin rangos queda cerrado.</p>
        </div>
        <Button id="app-schedule-copy-monday" variant="ghost" size="sm" onClick={copyMondayToWeekdays} disabled={!days}>
          Copiar lunes a lunes–viernes
        </Button>
      </div>
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {saved && <SuccessMessage id="app-schedule-saved">Horario guardado.</SuccessMessage>}
      <ErrorMessage error={saveError} id="app-schedule-error" />
      {Object.keys(fieldErrors).length > 0 && (
        <Alert tone="warning">
          {Object.values(fieldErrors).map((message) => (
            <div key={message}>{message}</div>
          ))}
        </Alert>
      )}
      {days && (
        <div>
          {days.map((day) => (
            <div key={day.dayOfWeek} id={`app-schedule-day-${day.dayOfWeek}`} className="schedule-row">
              <strong>{dayNames[day.dayOfWeek - 1]}</strong>
              <div className="schedule-ranges">
                {day.ranges.length === 0 && <span className="muted small">Cerrado</span>}
                {day.ranges.map((range, index) => (
                  <span key={index} className="time-range">
                    <input
                      id={`app-schedule-start-${day.dayOfWeek}-${index}`}
                      className="input"
                      type="time"
                      aria-label={`${dayNames[day.dayOfWeek - 1]} desde`}
                      value={range.start}
                      onChange={(event) =>
                        update(day.dayOfWeek, (ranges) => ranges.map((r, i) => (i === index ? { ...r, start: event.target.value } : r)))
                      }
                    />
                    –
                    <input
                      id={`app-schedule-end-${day.dayOfWeek}-${index}`}
                      className="input"
                      type="time"
                      aria-label={`${dayNames[day.dayOfWeek - 1]} hasta`}
                      value={range.end}
                      onChange={(event) =>
                        update(day.dayOfWeek, (ranges) => ranges.map((r, i) => (i === index ? { ...r, end: event.target.value } : r)))
                      }
                    />
                    <Button
                      id={`app-schedule-remove-${day.dayOfWeek}-${index}`}
                      variant="ghost"
                      size="sm"
                      aria-label="Quitar rango"
                      onClick={() => update(day.dayOfWeek, (ranges) => ranges.filter((_, i) => i !== index))}
                    >
                      <X size={14} />
                    </Button>
                  </span>
                ))}
                <Button
                  id={`app-schedule-add-${day.dayOfWeek}`}
                  variant="ghost"
                  size="sm"
                  onClick={() => update(day.dayOfWeek, (ranges) => [...ranges, { start: '08:00', end: '17:00' }])}
                >
                  <Plus size={14} /> Rango
                </Button>
              </div>
            </div>
          ))}
          <div className="actions end" style={{ marginTop: 16 }}>
            <Button id="app-schedule-save" loading={saving} onClick={save}>
              Guardar horario
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}

function ClosuresPanel({ resourceId }: { resourceId: string }) {
  const { data, error, loading, reload } = useAsync(() => resourcesApi.closures(resourceId), [resourceId])
  const [fullDay, setFullDay] = useState(true)
  const [date, setDate] = useState(todayInBogota())
  const [start, setStart] = useState('12:00')
  const [end, setEnd] = useState('14:00')
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<unknown>(null)
  const [notice, setNotice] = useState('')
  const [confirmMessage, setConfirmMessage] = useState('')

  const submit = async (confirm = false) => {
    setSaving(true)
    setFormError(null)
    setNotice('')
    try {
      const body = fullDay
        ? { date, reason: reason || undefined, confirm }
        : { start: `${date} ${start}`, end: `${date} ${end}`, reason: reason || undefined, confirm }
      const result = await resourcesApi.close(resourceId, body)
      setConfirmMessage('')
      setNotice(
        result.cancelledBookings ? `Cierre registrado. Se cancelaron ${result.cancelledBookings} reservas.` : 'Cierre registrado.',
      )
      reload()
    } catch (err) {
      // si el cierre cae sobre reservas confirmadas, el backend pide confirmarlo antes de cancelarlas
      if (err instanceof ApiError && err.code === 'CONFIRMATION_REQUIRED') setConfirmMessage(err.message)
      else setFormError(err)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (closureId: string) => {
    try {
      await resourcesApi.deleteClosure(resourceId, closureId)
      setNotice('Cierre eliminado.')
      reload()
    } catch (err) {
      setFormError(err)
    }
  }

  return (
    <section id="app-closures" className="card">
      <div className="card-header">
        <div>
          <h2>Cierres puntuales</h2>
          <p>Bloquea un día o un rango sin cambiar el horario semanal.</p>
        </div>
      </div>
      <form
        id="app-closure-form"
        className="form"
        onSubmit={(event) => {
          event.preventDefault()
          submit(false)
        }}
      >
        <SuccessMessage id="app-closure-saved">{notice}</SuccessMessage>
        <ErrorMessage error={formError} id="app-closure-error" />
        <div className="tabs" role="tablist">
          <button id="app-closure-full-day" type="button" className={`tab${fullDay ? ' active' : ''}`} onClick={() => setFullDay(true)}>
            Día completo
          </button>
          <button id="app-closure-range" type="button" className={`tab${!fullDay ? ' active' : ''}`} onClick={() => setFullDay(false)}>
            Rango de horas
          </button>
        </div>
        <div className="toolbar">
          <TextField id="app-closure-date" label="Fecha" type="date" min={todayInBogota()} value={date} onChange={(e) => setDate(e.target.value)} />
          {!fullDay && (
            <>
              <TextField id="app-closure-start" label="Desde" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
              <TextField id="app-closure-end" label="Hasta" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
            </>
          )}
          <TextField id="app-closure-reason" label="Motivo (opcional)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button id="app-closure-submit" type="submit" loading={saving}>
            Registrar cierre
          </Button>
        </div>
      </form>
      <div style={{ marginTop: 16 }}>
        <ErrorMessage error={error} />
        {loading && <Loading />}
        {data && data.length === 0 && <p className="muted small">No hay cierres próximos.</p>}
        {data && data.length > 0 && (
          <table id="app-closure-list" className="table">
            <tbody>
              {data.map((closure) => (
                <tr key={closure.id} id={`app-closure-${closure.id}`}>
                  <td>
                    {closure.fullDay
                      ? `${formatDate(closure.start.slice(0, 10))} · día completo`
                      : `${formatDate(closure.start.slice(0, 10))} · ${closure.start.slice(11, 16)} – ${closure.end.slice(11, 16)}`}
                    {closure.reason && <div className="small muted">{closure.reason}</div>}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Button
                      id={`app-closure-delete-${closure.id}`}
                      variant="ghost"
                      size="sm"
                      aria-label="Eliminar cierre"
                      onClick={() => remove(closure.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {confirmMessage && (
        <Modal
          title="El cierre afecta reservas"
          onClose={() => setConfirmMessage('')}
          footer={
            <>
              <Button id="app-confirm-cancel" variant="secondary" onClick={() => setConfirmMessage('')}>
                Volver
              </Button>
              <Button id="app-confirm-accept" variant="danger" loading={saving} onClick={() => submit(true)}>
                Cerrar y cancelar reservas
              </Button>
            </>
          }
        >
          <p>{confirmMessage}</p>
        </Modal>
      )}
    </section>
  )
}
