import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { businessApi, catalogApi } from '../../api/endpoints'
import { useAuth } from '../../auth/AuthContext'
import { Button, ErrorMessage, Loading, PageHeader, SelectField, SuccessMessage, TextAreaField, TextField } from '../../components/ui'
import { useAsync } from '../../lib/useAsync'
import { useBusinessId } from './useBusiness'

const businessTypes = ['SALUD', 'BELLEZA', 'BIENESTAR', 'DEPORTE', 'EDUCACION', 'CONSULTORIA', 'ENTRETENIMIENTO', 'OTRO']
const typeLabels: Record<string, string> = {
  SALUD: 'Salud',
  BELLEZA: 'Belleza',
  BIENESTAR: 'Bienestar',
  DEPORTE: 'Deporte',
  EDUCACION: 'Educación',
  CONSULTORIA: 'Consultoría',
  ENTRETENIMIENTO: 'Entretenimiento',
  OTRO: 'Otro',
}

export function BusinessSettingsPage() {
  const businessId = useBusinessId()
  const { refresh } = useAuth()
  const { data, error, loading } = useAsync(async () => {
    const [detail, leadTime] = await Promise.all([catalogApi.business(businessId), businessApi.leadTime(businessId)])
    return { detail, leadTime }
  }, [businessId])
  const [form, setForm] = useState({ name: '', description: '', address: '', businessType: '', phone: '' })
  const [hours, setHours] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [profileError, setProfileError] = useState<unknown>(null)
  const [profileNotice, setProfileNotice] = useState('')
  const [leadError, setLeadError] = useState<unknown>(null)
  const [leadNotice, setLeadNotice] = useState('')
  const [saving, setSaving] = useState('')

  useEffect(() => {
    if (!data) return
    const d = data.detail
    setForm({
      name: d.name ?? '',
      description: d.description ?? '',
      address: d.address ?? '',
      businessType: d.businessType ?? '',
      phone: d.phone ?? '',
    })
    setHours(String(data.leadTime.hours))
  }, [data])

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    setSaving('profile')
    setProfileError(null)
    setFieldErrors({})
    setProfileNotice('')
    try {
      await businessApi.update(businessId, {
        name: form.name.trim(),
        description: form.description.trim(),
        address: form.address.trim(),
        businessType: form.businessType,
        phone: form.phone.trim(),
      })
      setProfileNotice('Datos del negocio actualizados.')
      await refresh()
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fields)
      setProfileError(err)
    } finally {
      setSaving('')
    }
  }

  const saveLeadTime = async (event: FormEvent) => {
    event.preventDefault()
    setSaving('lead')
    setLeadError(null)
    setLeadNotice('')
    try {
      const response = await businessApi.setLeadTime(businessId, Number(hours))
      setLeadNotice(`Los clientes podrán reservar con al menos ${response.hours} h de antelación.`)
    } catch (err) {
      setLeadError(err)
    } finally {
      setSaving('')
    }
  }

  return (
    <div id="app-page-business" className="form" style={{ gap: 24 }}>
      <PageHeader title="Mi negocio" description="Información que ven tus clientes y reglas de reserva." />
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {data && (
        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          <section className="card">
            <div className="card-header">
              <h2>Perfil del negocio</h2>
            </div>
            <form id="app-business-form" className="form" onSubmit={saveProfile} noValidate>
              <SuccessMessage id="app-business-saved">{profileNotice}</SuccessMessage>
              <ErrorMessage error={profileError} id="app-business-error" />
              <TextField
                id="app-business-name"
                label="Nombre"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={fieldErrors.name}
              />
              <TextAreaField
                id="app-business-description"
                label="Descripción"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                error={fieldErrors.description}
              />
              <TextField
                id="app-business-address-input"
                label="Dirección"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                error={fieldErrors.address}
              />
              <div className="form-row">
                <SelectField
                  id="app-business-type"
                  label="Tipo de negocio"
                  value={form.businessType}
                  onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                  error={fieldErrors.businessType}
                >
                  <option value="">Sin definir</option>
                  {businessTypes.map((type) => (
                    <option key={type} value={type}>
                      {typeLabels[type]}
                    </option>
                  ))}
                </SelectField>
                <TextField
                  id="app-business-phone-input"
                  label="Teléfono"
                  hint="Celular (3XXXXXXXXX) o fijo (60XXXXXXXX)."
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  error={fieldErrors.phone}
                />
              </div>
              <div className="actions end">
                <Button id="app-business-save" type="submit" loading={saving === 'profile'}>
                  Guardar cambios
                </Button>
              </div>
            </form>
          </section>
          <section className="card">
            <div className="card-header">
              <div>
                <h2>Antelación mínima</h2>
                <p>Con cuántas horas de anticipación se puede reservar.</p>
              </div>
            </div>
            <form id="app-lead-time-form" className="form" onSubmit={saveLeadTime} noValidate>
              <SuccessMessage id="app-lead-time-saved">{leadNotice}</SuccessMessage>
              <ErrorMessage error={leadError} id="app-lead-time-error" />
              <TextField
                id="app-lead-time-hours"
                label="Horas"
                type="number"
                min={1}
                max={720}
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              />
              <div className="actions end">
                <Button id="app-lead-time-save" type="submit" loading={saving === 'lead'}>
                  Guardar
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
