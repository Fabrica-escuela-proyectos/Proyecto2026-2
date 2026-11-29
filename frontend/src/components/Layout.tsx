import {
  BarChart3,
  Boxes,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Store,
  UserRound,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import type { Role } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { initials, roleLabels } from '../lib/format'
import { Button } from './ui'

interface NavItem {
  id: string
  to: string
  label: string
  icon: ReactNode
}

const navByRole: Record<Role, { section: string; items: NavItem[] }[]> = {
  CLIENTE: [
    {
      section: 'Mi cuenta',
      items: [
        { id: 'app-nav-dashboard', to: '/client', label: 'Inicio', icon: <LayoutDashboard size={18} /> },
        { id: 'app-nav-catalog', to: '/client/catalog', label: 'Reservar servicio', icon: <CalendarPlus size={18} /> },
        { id: 'app-nav-bookings', to: '/client/bookings', label: 'Mis reservas', icon: <CalendarCheck size={18} /> },
        { id: 'app-nav-profile', to: '/profile', label: 'Mi perfil', icon: <UserRound size={18} /> },
      ],
    },
  ],
  PROVEEDOR: [
    {
      section: 'Operación',
      items: [
        { id: 'app-nav-dashboard', to: '/provider', label: 'Panel', icon: <LayoutDashboard size={18} /> },
        { id: 'app-nav-agenda', to: '/provider/agenda', label: 'Agenda de reservas', icon: <CalendarDays size={18} /> },
        { id: 'app-nav-reports', to: '/provider/reports', label: 'Reportes', icon: <BarChart3 size={18} /> },
      ],
    },
    {
      section: 'Configuración',
      items: [
        { id: 'app-nav-services', to: '/provider/services', label: 'Servicios', icon: <Store size={18} /> },
        { id: 'app-nav-resources', to: '/provider/resources', label: 'Recursos y horarios', icon: <Boxes size={18} /> },
        { id: 'app-nav-business', to: '/provider/business', label: 'Mi negocio', icon: <Settings size={18} /> },
        { id: 'app-nav-profile', to: '/profile', label: 'Mi perfil', icon: <UserRound size={18} /> },
      ],
    },
  ],
  ADMINISTRADOR: [
    {
      section: 'Plataforma',
      items: [
        { id: 'app-nav-dashboard', to: '/admin', label: 'Resumen', icon: <ShieldCheck size={18} /> },
        { id: 'app-nav-users', to: '/admin/users', label: 'Usuarios', icon: <Users size={18} /> },
        { id: 'app-nav-profile', to: '/profile', label: 'Mi perfil', icon: <UserRound size={18} /> },
      ],
    },
  ],
}

export function Layout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  if (!session) return null
  const sections = navByRole[session.role]

  const onLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside id="app-sidebar" className={`sidebar${menuOpen ? ' open' : ''}`} aria-label="Navegación principal">
        <div className="brand">
          <span className="brand-mark">
            <CalendarCheck size={18} />
          </span>
          Agenda Pro
        </div>
        <nav className="nav" onClick={() => setMenuOpen(false)}>
          {sections.map((group) => (
            <div key={group.section} className="nav">
              <span className="nav-section">{group.section}</span>
              {group.items.map((item) => (
                <NavLink key={item.id} id={item.id} to={item.to} end>
                  {item.icon}
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        {session.businessName && (
          <div className="sidebar-footer">
            Negocio
            <div id="app-sidebar-business" style={{ color: '#fff', fontWeight: 600 }}>
              {session.businessName}
            </div>
          </div>
        )}
      </aside>

      <div className="main-area">
        <header id="app-header" className="topbar">
          <Button
            id="app-menu-toggle"
            variant="ghost"
            className="menu-toggle"
            aria-label="Abrir menú"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Menu size={20} />
          </Button>
          <div />
          <div className="topbar-user">
            <span className="avatar" aria-hidden>
              {initials(session.user.fullName)}
            </span>
            <div className="user-meta">
              <strong id="app-header-user-name">{session.user.fullName}</strong>
              <span id="app-header-user-role">{roleLabels[session.role]}</span>
            </div>
            <Button id="app-logout" variant="ghost" size="sm" onClick={onLogout}>
              <LogOut size={16} />
              Salir
            </Button>
          </div>
        </header>
        <main id="app-main-content" className="content">
          <Outlet />
        </main>
        <footer id="app-footer" className="app-footer">
          Agenda Pro · Plataforma de reservas de servicios · CodeF@ctory UdeA
        </footer>
      </div>
    </div>
  )
}
