import { BarChart3, CalendarCheck, Clock3, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

export function AuthLayout({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="auth-page">
      <aside className="auth-aside">
        <div className="brand">
          <span className="brand-mark">
            <CalendarCheck size={18} />
          </span>
          Agenda Pro
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <h1>Agendas ordenadas, recursos bien usados y clientes que vuelven.</h1>
          <ul>
            <li>
              <Clock3 size={18} /> Disponibilidad real por recurso y horario
            </li>
            <li>
              <ShieldCheck size={18} /> Sin sobrecupos: cada horario se reserva una sola vez
            </li>
            <li>
              <BarChart3 size={18} /> Reportes de ocupación y uso de servicios
            </li>
          </ul>
        </div>
        <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Clínicas, consultorios, salones y centros deportivos.</p>
      </aside>
      <main className="auth-main">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  )
}
