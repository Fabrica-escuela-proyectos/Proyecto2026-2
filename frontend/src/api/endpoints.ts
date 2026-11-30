import { request } from './client'
import type {
  AssignedResource,
  BookingItem,
  BookingStatus,
  BookingValueReport,
  BookingsByStatusReport,
  BusinessBookingItem,
  BusinessDetail,
  BusinessItem,
  BusinessOccupancyReport,
  Closure,
  CreateBookingRequest,
  DaySchedule,
  DeactivationResult,
  LoginResponse,
  MfaSetupResponse,
  Page,
  PlatformSummaryReport,
  ProviderResponse,
  RegisterProviderRequest,
  RegisterUserRequest,
  ResourceOccupancyReport,
  ResourceResponse,
  ResourceType,
  Role,
  ServiceAvailability,
  ServiceInput,
  ServiceResponse,
  TopServicesReport,
  UpdateBusinessRequest,
  UserResponse,
  WeekSchedule,
} from './types'

export interface Period {
  from?: string
  to?: string
}

export const authApi = {
  login: (email: string, password: string, mfaCode?: string) =>
    request<LoginResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password, mfaCode: mfaCode || undefined },
      anonymous: true,
    }),
  logout: () => request<void>('/api/v1/auth/logout', { method: 'POST' }),
  mfaSetup: () => request<MfaSetupResponse>('/api/v1/auth/mfa/setup', { method: 'POST' }),
  mfaActivate: (code: string) => request<void>('/api/v1/auth/mfa/activate', { method: 'POST', body: { code } }),
}

export const accountsApi = {
  registerClient: (data: RegisterUserRequest) =>
    request<{ id: string }>('/api/v1/users', { method: 'POST', body: data, anonymous: true }),
  registerProvider: (data: RegisterProviderRequest) =>
    request<{ userId: string; businessId: string }>('/api/v1/providers', { method: 'POST', body: data, anonymous: true }),
  user: (userId: string) => request<UserResponse>(`/api/v1/users/${userId}`),
  myProvider: () => request<ProviderResponse>('/api/v1/providers/me'),
  changeRole: (userId: string, role: Role, mfaCode: string) =>
    request<{ userId: string; email: string; role: Role }>(`/api/v1/users/${userId}/role`, {
      method: 'PATCH',
      body: { role },
      headers: { 'X-MFA-Code': mfaCode },
    }),
  deleteUser: (userId: string, mfaCode: string) =>
    request<void>(`/api/v1/users/${userId}`, { method: 'DELETE', headers: { 'X-MFA-Code': mfaCode } }),
}

export const catalogApi = {
  businesses: (page = 0, size = 12) => request<Page<BusinessItem>>('/api/v1/businesses', { query: { page, size } }),
  business: (businessId: string) => request<BusinessDetail>(`/api/v1/businesses/${businessId}`),
  availability: (serviceId: string, date: string) =>
    request<ServiceAvailability>(`/api/v1/services/${serviceId}/availability`, { query: { date } }),
}

export const businessApi = {
  update: (businessId: string, data: UpdateBusinessRequest) =>
    request<BusinessDetail>(`/api/v1/businesses/${businessId}`, { method: 'PATCH', body: data }),
  leadTime: (businessId: string) => request<{ hours: number }>(`/api/v1/businesses/${businessId}/booking-lead-time`),
  setLeadTime: (businessId: string, hours: number) =>
    request<{ hours: number }>(`/api/v1/businesses/${businessId}/booking-lead-time`, { method: 'PUT', body: { hours } }),
}

export const servicesApi = {
  list: (businessId: string) => request<ServiceResponse[]>(`/api/v1/businesses/${businessId}/services`),
  create: (businessId: string, data: ServiceInput) =>
    request<ServiceResponse>(`/api/v1/businesses/${businessId}/services`, { method: 'POST', body: data }),
  update: (serviceId: string, data: Partial<ServiceInput>) =>
    request<ServiceResponse>(`/api/v1/services/${serviceId}`, { method: 'PATCH', body: data }),
  deactivate: (serviceId: string, confirm = false) =>
    request<DeactivationResult>(`/api/v1/services/${serviceId}/deactivation`, { method: 'POST', body: { confirm } }),
  reactivate: (serviceId: string) => request<ServiceResponse>(`/api/v1/services/${serviceId}/reactivation`, { method: 'POST' }),
  resources: (serviceId: string) =>
    request<{ serviceId: string; resources: AssignedResource[] }>(`/api/v1/services/${serviceId}/resources`),
  assignResources: (serviceId: string, resourceIds: string[]) =>
    request<{ serviceId: string; resources: AssignedResource[] }>(`/api/v1/services/${serviceId}/resources`, {
      method: 'PUT',
      body: { resourceIds },
    }),
}

export const resourcesApi = {
  list: (businessId: string) => request<ResourceResponse[]>(`/api/v1/businesses/${businessId}/resources`),
  create: (businessId: string, name: string, type: ResourceType) =>
    request<ResourceResponse>(`/api/v1/businesses/${businessId}/resources`, { method: 'POST', body: { name, type } }),
  update: (resourceId: string, data: { name?: string; type?: ResourceType }) =>
    request<ResourceResponse>(`/api/v1/resources/${resourceId}`, { method: 'PATCH', body: data }),
  deactivate: (resourceId: string, confirm = false) =>
    request<DeactivationResult>(`/api/v1/resources/${resourceId}/deactivation`, { method: 'POST', body: { confirm } }),
  reactivate: (resourceId: string) =>
    request<ResourceResponse>(`/api/v1/resources/${resourceId}/reactivation`, { method: 'POST' }),
  schedule: (resourceId: string) => request<WeekSchedule>(`/api/v1/resources/${resourceId}/availability`),
  setSchedule: (resourceId: string, days: DaySchedule[]) =>
    request<WeekSchedule>(`/api/v1/resources/${resourceId}/availability`, { method: 'PUT', body: { days } }),
  closures: (resourceId: string) => request<Closure[]>(`/api/v1/resources/${resourceId}/closures`),
  close: (resourceId: string, data: { date?: string; start?: string; end?: string; reason?: string; confirm?: boolean }) =>
    request<{ closure: Closure; cancelledBookings: number; message?: string }>(`/api/v1/resources/${resourceId}/closures`, {
      method: 'POST',
      body: data,
    }),
  deleteClosure: (resourceId: string, closureId: string) =>
    request<void>(`/api/v1/resources/${resourceId}/closures/${closureId}`, { method: 'DELETE' }),
}

export const bookingsApi = {
  create: (data: CreateBookingRequest) => request<BookingItem>('/api/v1/bookings', { method: 'POST', body: data }),
  mine: (status?: BookingStatus, page = 0, size = 20) =>
    request<Page<BookingItem>>('/api/v1/bookings/me', { query: { status, page, size } }),
  cancel: (bookingId: string) =>
    request<BookingItem>(`/api/v1/bookings/${bookingId}/cancellation`, { method: 'POST', body: {} }),
  ofBusiness: (businessId: string, filters: Period & { status?: BookingStatus; page?: number; size?: number }) =>
    request<Page<BusinessBookingItem>>(`/api/v1/businesses/${businessId}/bookings`, { query: { ...filters } }),
  complete: (bookingId: string) => request<BookingItem>(`/api/v1/bookings/${bookingId}/completion`, { method: 'POST' }),
  cancelAsProvider: (bookingId: string, reason: string) =>
    request<BookingItem>(`/api/v1/bookings/${bookingId}/provider-cancellation`, { method: 'POST', body: { reason } }),
}

export const reportsApi = {
  bookingsByStatus: (businessId: string, period: Period) =>
    request<BookingsByStatusReport>(`/api/v1/businesses/${businessId}/reports/bookings-by-status`, { query: { ...period } }),
  resourceOccupancy: (businessId: string, period: Period) =>
    request<ResourceOccupancyReport>(`/api/v1/businesses/${businessId}/reports/resource-occupancy`, { query: { ...period } }),
  businessOccupancy: (businessId: string, period: Period, groupBy: 'DAY' | 'WEEK') =>
    request<BusinessOccupancyReport>(`/api/v1/businesses/${businessId}/reports/occupancy`, {
      query: { ...period, groupBy },
    }),
  topServices: (businessId: string, period: Period) =>
    request<TopServicesReport>(`/api/v1/businesses/${businessId}/reports/top-services`, { query: { ...period } }),
  bookingValue: (businessId: string, period: Period) =>
    request<BookingValueReport>(`/api/v1/businesses/${businessId}/reports/booking-value`, { query: { ...period } }),
  platformSummary: (period: Period) =>
    request<PlatformSummaryReport>('/api/v1/admin/reports/platform-summary', { query: { ...period } }),
}
