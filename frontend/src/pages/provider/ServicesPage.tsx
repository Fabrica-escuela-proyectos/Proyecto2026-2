import { Plus, Store } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { ApiError } from '../../api/client'
import { resourcesApi, servicesApi } from '../../api/endpoints'
import type { ServiceResponse } from '../../api/types'
import {
  Alert,
  Button,
  EmptyState,
  ErrorMessage,
  Loading,
  Modal,
  PageHeader,
  SuccessMessage,
  TextAreaField,
  TextField,
} from '../../components/ui'
import { formatCop, formatMinutes } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { useBusinessId } from './useBusiness'

const emptyForm = { name: '', description: '', durationMinutes: '60', priceCop: '' }

export function ServicesPage() {
  const businessId = useBusinessId()
  const { data, error, loading, reload } = useAsync(() => servicesApi.list(businessId), [businessId])
  const [editing, setEditing] = useState<ServiceResponse | 'new' | null>(null)
  const [assigning, setAssigning] = useState<ServiceResponse | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState<{ service: ServiceResponse; message: string } | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState<unknown>(null)
  const [busyId, setBusyId] = useState('')

  const done = (message: string) => {
    setNotice(message)
    setActionError(null)
    reload()
  }

  const deactivate = async (service: ServiceResponse, confirm: boolean) => {
    setBusyId(service.id)
    setActionError(null)
    try {
      const result = await servicesApi.deactivate(service.id, confirm)
      setConfirmDeactivate(null)
      done(
        result.cancelledBookings
          ? `Servicio desactivado. Se cancelaron ${result.cancelledBookings} reservas futuras.`
          : 'Servicio desactivado.',
      )
    } catch (err) {
      // con reservas futuras el backend pide confirmar antes de cancelarlas
      if (err instanceof ApiError && err.code === 'CONFIRMATION_REQUIRED') setConfirmDeactivate({ service, message: err.message })
      else setActionError(err)
    } finally {
      setBusyId('')
    }
  }

  const reactivate = async (service: ServiceResponse) => {
    setBusyId(service.id)
    try {
      await servicesApi.reactivate(service.id)
      done('Servicio reactivado.')
    } catch (err) {
      setActionError(err)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div id="app-page-provider-services" className="form" style={{ gap: 24 }}>
      <PageHeader
        title="Servicios"
        description="Lo que tus clientes pueden reservar."
        actions={
          <Button id="app-service-create" onClick={() => setEditing('new')}>
            <Plus size={16} /> Nuevo servicio
          </Button>
        }
      />
      <SuccessMessage>{notice}</SuccessMessage>
      <ErrorMessage error={actionError} />
      <section className="card">
        <ErrorMessage error={error} />
        {loading && <Loading />}
        {data && data.length === 0 && (
          <EmptyState
            icon={<Store size={22} />}
            title="Aún no tienes servicios"
            description="Crea el primero para empezar a recibir reservas."
          />
        )}
        {data && data.length > 0 && (
          <div className="table-wrap">
            <table id="app-service-list" className="table">
              <thead>
                <tr>
                  <th>Servicio</th>
                  <th>Duración</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((service) => (
                  <tr key={service.id} id={`app-service-card-${service.id}`}>
                    <td>
                      <strong className="app-service-name">{service.name}</strong>
                      {service.description && <div className="small muted">{service.description}</div>}
                    </td>
                    <td className="app-service-duration">{formatMinutes(service.durationMinutes)}</td>
                    <td className="app-service-price">{formatCop(service.priceCop)}</td>
                    <td>
                      <span
                        id={`app-service-state-${service.id}`}
                        className={`badge ${service.active ? 'badge-completada' : 'badge-neutral'}`}
                      >
                        {service.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div className="actions end">
                        <Button id={`app-service-edit-${service.id}`} variant="ghost" size="sm" onClick={() => setEditing(service)}>
                          Editar
                        </Button>
                        <Button
                          id={`app-service-resources-${service.id}`}
                          variant="ghost"
                          size="sm"
                          onClick={() => setAssigning(service)}
                        >
                          Recursos
                        </Button>
                        {service.active ? (
                          <Button
                            id={`app-service-deactivate-${service.id}`}
                            variant="ghost"
                            size="sm"
                            loading={busyId === service.id}
                            onClick={() => deactivate(service, false)}
                          >
                            Desactivar
                          </Button>
                        ) : (
                          <Button
                            id={`app-service-reactivate-${service.id}`}
                            variant="ghost"
                            size="sm"
                            loading={busyId === service.id}
                            onClick={() => reactivate(service)}
                          >
                            Reactivar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <ServiceForm
          businessId={businessId}
          service={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null)
            done(message)
          }}
        />
      )}
      {assigning && (
        <AssignResources
          businessId={businessId}
          service={assigning}
          onClose={() => setAssigning(null)}
          onSaved={() => {
            setAssigning(null)
            done('Recursos del servicio actualizados.')
          }}
        />
      )}
      {confirmDeactivate && (
        <Modal
          title="Desactivar servicio con reservas"
          onClose={() => setConfirmDeactivate(null)}
          footer={
            <>
              <Button id="app-confirm-cancel" variant="secondary" onClick={() => setConfirmDeactivate(null)}>
                Volver
              </Button>
              <Button
                id="app-confirm-accept"
                variant="danger"
                loading={busyId === confirmDeactivate.service.id}
                onClick={() => deactivate(confirmDeactivate.service, true)}
              >
                Desactivar y cancelar reservas
              </Button>
            </>
          }
        >
          <p>{confirmDeactivate.message}</p>
        </Modal>
      )}
    </div>
  )
}

function ServiceForm({
  businessId,
  service,
  onClose,
  onSaved,
}: {
  businessId: string
  service: ServiceResponse | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [form, setForm] = useState(
    service
      ? {
          name: service.name,
          description: service.description ?? '',
          durationMinutes: String(service.durationMinutes),
          priceCop: String(service.priceCop),
        }
      : emptyForm,
  )
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setFieldErrors({})
    const data = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      durationMinutes: Number(form.durationMinutes),
      priceCop: Number(form.priceCop),
    }
    try {
      if (service) await servicesApi.update(service.id, data)
      else await servicesApi.create(businessId, data)
      onSaved(service ? 'Servicio actualizado.' : 'Servicio creado. Asígnale un recurso con horario para que se pueda reservar.')
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fields)
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      id="app-service-modal"
      title={service ? 'Editar servicio' : 'Nuevo servicio'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button id="app-service-save" type="submit" form="app-service-form" loading={saving}>
            Guardar
          </Button>
        </>
      }
    >
      <form id="app-service-form" className="form" onSubmit={submit} noValidate>
        <ErrorMessage error={error} id="app-service-form-error" />
        <TextField
          id="app-service-form-name"
          label="Nombre"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          error={fieldErrors.name}
          required
        />
        <TextAreaField
          id="app-service-form-description"
          label="Descripción"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          error={fieldErrors.description}
        />
        <div className="form-row">
          <TextField
            id="app-service-form-duration"
            label="Duración (minutos)"
            type="number"
            min={1}
            value={form.durationMinutes}
            onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })}
            error={fieldErrors.durationMinutes}
            required
          />
          <TextField
            id="app-service-form-price"
            label="Precio (COP)"
            type="number"
            min={0}
            value={form.priceCop}
            onChange={(event) => setForm({ ...form, priceCop: event.target.value })}
            error={fieldErrors.priceCop}
            required
          />
        </div>
      </form>
    </Modal>
  )
}

function AssignResources({
  businessId,
  service,
  onClose,
  onSaved,
}: {
  businessId: string
  service: ServiceResponse
  onClose: () => void
  onSaved: () => void
}) {
  const { data, error, loading } = useAsync(async () => {
    const [all, assigned] = await Promise.all([resourcesApi.list(businessId), servicesApi.resources(service.id)])
    return { all, assigned: assigned.resources.map((r) => r.id) }
  }, [businessId, service.id])
  const [selected, setSelected] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<unknown>(null)
  const current = selected ?? data?.assigned ?? []

  const toggle = (id: string) => setSelected(current.includes(id) ? current.filter((x) => x !== id) : [...current, id])

  const save = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      await servicesApi.assignResources(service.id, current)
      onSaved()
    } catch (err) {
      setSaveError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      id="app-assign-resources-modal"
      title={`Recursos de ${service.name}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button id="app-assign-resources-save" loading={saving} onClick={save} disabled={!data}>
            Guardar
          </Button>
        </>
      }
    >
      <ErrorMessage error={error ?? saveError} />
      {loading && <Loading />}
      {data && data.all.length === 0 && <Alert tone="warning">Primero registra un recurso en “Recursos y horarios”.</Alert>}
      {data && data.all.length > 0 && (
        <div id="app-assign-resources-list" className="form" style={{ gap: 8 }}>
          {data.all.map((resource) => (
            <label key={resource.id} className="service-row" style={{ cursor: 'pointer' }}>
              <span>
                <strong>{resource.name}</strong>
                <span className="small muted"> · {resource.type}</span>
                {!resource.active && <span className="badge badge-neutral" style={{ marginLeft: 8 }}>Inactivo</span>}
              </span>
              <input
                id={`app-assign-resource-${resource.id}`}
                type="checkbox"
                checked={current.includes(resource.id)}
                onChange={() => toggle(resource.id)}
              />
            </label>
          ))}
        </div>
      )}
    </Modal>
  )
}
