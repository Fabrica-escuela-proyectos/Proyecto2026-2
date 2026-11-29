import { AlertCircle, CheckCircle2, Info, Inbox, TriangleAlert } from 'lucide-react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { useEffect, useId } from 'react'
import { ApiError } from '../api/client'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

export function Button({
  variant = 'primary',
  size,
  block,
  loading,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm'; block?: boolean; loading?: boolean }) {
  const classes = ['btn', `btn-${variant}`, size ? `btn-${size}` : '', block ? 'btn-block' : '', className ?? '']
  return (
    <button type="button" className={classes.join(' ').trim()} disabled={rest.disabled || loading} {...rest}>
      {loading && <span className="spinner" style={{ width: 14, height: 14 }} aria-hidden />}
      {children}
    </button>
  )
}

interface FieldProps {
  id: string
  label: string
  error?: string
  hint?: string
}

export function TextField({ id, label, error, hint, className, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={rest.name ?? id}
        className={`input${error ? ' invalid' : ''} ${className ?? ''}`.trim()}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...rest}
      />
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  )
}

export function TextAreaField({ id, label, error, hint, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} name={rest.name ?? id} className={`input${error ? ' invalid' : ''}`} {...rest} />
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  )
}

export function SelectField({
  id,
  label,
  error,
  hint,
  children,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={rest.name ?? id} className={`input${error ? ' invalid' : ''}`} {...rest}>
        {children}
      </select>
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  )
}

type AlertTone = 'success' | 'error' | 'info' | 'warning'

const alertIcons = { success: CheckCircle2, error: AlertCircle, info: Info, warning: TriangleAlert }

export function Alert({ id, tone, children, detail }: { id?: string; tone: AlertTone; children: ReactNode; detail?: string }) {
  const Icon = alertIcons[tone]
  return (
    <div id={id} className={`alert alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
      <div>
        {children}
        {detail && <small>{detail}</small>}
      </div>
    </div>
  )
}

// los ids fijos de los mensajes permiten que las pruebas web los encuentren en cualquier pantalla
export function ErrorMessage({ error, id = 'app-error-message' }: { error: unknown; id?: string }) {
  if (!error) return null
  const message = error instanceof ApiError || error instanceof Error ? error.message : String(error)
  const trace = error instanceof ApiError && error.traceId ? `Código de seguimiento: ${error.traceId}` : undefined
  return (
    <Alert id={id} tone="error" detail={trace}>
      {message}
    </Alert>
  )
}

export function SuccessMessage({ children, id = 'app-success-message' }: { children: ReactNode; id?: string }) {
  if (!children) return null
  return (
    <Alert id={id} tone="success">
      {children}
    </Alert>
  )
}

export function Loading({ id = 'app-loading', label = 'Cargando…' }: { id?: string; label?: string }) {
  return (
    <div id={id} className="loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden />
      {label}
    </div>
  )
}

export function EmptyState({
  id = 'app-empty-state',
  title,
  description,
  action,
  icon,
}: {
  id?: string
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div id={id} className="empty">
      <div className="empty-icon">{icon ?? <Inbox size={22} />}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

export function Modal({
  id = 'app-confirmation-modal',
  title,
  children,
  onClose,
  footer,
}: {
  id?: string
  title: string
  children: ReactNode
  onClose: () => void
  footer: ReactNode
}) {
  const titleId = useId()
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div id={id} className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        {children}
        <div className="actions end">{footer}</div>
      </div>
    </div>
  )
}

export function PageHeader({ id, title, description, actions }: { id?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div id={id} className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  )
}

export function StatCard({
  id,
  label,
  value,
  hint,
  icon,
  tone = 'primary',
}: {
  id: string
  label: string
  value: ReactNode
  hint?: string
  icon: ReactNode
  tone?: 'primary' | 'success' | 'danger' | 'warning'
}) {
  return (
    <div id={id} className="card stat">
      <span className="stat-label">
        <span className={`stat-icon tone-${tone}`}>{icon}</span>
        {label}
      </span>
      <span id={`${id}-value`} className="stat-value">
        {value}
      </span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  )
}

const statusLabels: Record<string, string> = {
  CONFIRMADA: 'Confirmada',
  CANCELADA: 'Cancelada',
  COMPLETADA: 'Completada',
}

export function StatusBadge({ id, status }: { id?: string; status: string }) {
  return (
    <span id={id} className={`badge badge-${status.toLowerCase()}`} data-status={status}>
      {statusLabels[status] ?? status}
    </span>
  )
}
