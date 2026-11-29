import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, homeFor, useAuth } from './auth/AuthContext'
import { RequireRole } from './auth/RequireRole'
import { Layout } from './components/Layout'
import { Loading } from './components/ui'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { UsersPage } from './pages/admin/UsersPage'
import { AuthLayout } from './pages/auth/AuthLayout'
import { LoginPage } from './pages/auth/LoginPage'
import { MfaSetupPage } from './pages/auth/MfaSetupPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { BusinessBookingPage } from './pages/client/BusinessBookingPage'
import { CatalogPage } from './pages/client/CatalogPage'
import { ClientDashboard } from './pages/client/ClientDashboard'
import { MyBookingsPage } from './pages/client/MyBookingsPage'
import { ProfilePage } from './pages/ProfilePage'
import { AgendaPage } from './pages/provider/AgendaPage'
import { BusinessSettingsPage } from './pages/provider/BusinessSettingsPage'
import { ProviderDashboard } from './pages/provider/ProviderDashboard'
import { ReportsPage } from './pages/provider/ReportsPage'
import { ResourcesPage } from './pages/provider/ResourcesPage'
import { ServicesPage } from './pages/provider/ServicesPage'

function Home() {
  const { session, ready } = useAuth()
  if (!ready) return <Loading />
  return <Navigate to={session ? homeFor(session.role) : '/login'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<AuthLayout id="app-page-login"><LoginPage /></AuthLayout>} />
          <Route path="/register" element={<AuthLayout id="app-page-register"><RegisterPage /></AuthLayout>} />
          <Route path="/mfa-setup" element={<AuthLayout id="app-page-mfa-setup"><MfaSetupPage /></AuthLayout>} />

          <Route element={<RequireRole roles={['CLIENTE', 'PROVEEDOR', 'ADMINISTRADOR']} />}>
            <Route element={<Layout />}>
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route element={<RequireRole roles={['CLIENTE']} />}>
            <Route element={<Layout />}>
              <Route path="/client" element={<ClientDashboard />} />
              <Route path="/client/catalog" element={<CatalogPage />} />
              <Route path="/client/catalog/:businessId" element={<BusinessBookingPage />} />
              <Route path="/client/bookings" element={<MyBookingsPage />} />
            </Route>
          </Route>

          <Route element={<RequireRole roles={['PROVEEDOR']} />}>
            <Route element={<Layout />}>
              <Route path="/provider" element={<ProviderDashboard />} />
              <Route path="/provider/agenda" element={<AgendaPage />} />
              <Route path="/provider/reports" element={<ReportsPage />} />
              <Route path="/provider/services" element={<ServicesPage />} />
              <Route path="/provider/resources" element={<ResourcesPage />} />
              <Route path="/provider/business" element={<BusinessSettingsPage />} />
            </Route>
          </Route>

          <Route element={<RequireRole roles={['ADMINISTRADOR']} />}>
            <Route element={<Layout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UsersPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
