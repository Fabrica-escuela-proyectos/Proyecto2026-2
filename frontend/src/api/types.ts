// Contratos de la API tal como los publica el backend (docs/api/referencia-api-sprint-2.md)

export type Role = 'CLIENTE' | 'PROVEEDOR' | 'ADMINISTRADOR'
export type BookingStatus = 'CONFIRMADA' | 'CANCELADA' | 'COMPLETADA'
export type ResourceType = 'SALA' | 'EQUIPO' | 'PERSONAL'

export interface ApiErrorBody {
  status: number
  error: string
  message: string
  path?: string
  fields?: Record<string, string>
  traceId?: string
}

export interface LoginResponse {
  token: string
  expiresIn: number
  role: Role
}

export interface RegisterUserRequest {
  fullName: string
  email: string
  cellphone: string
  password: string
}

export interface RegisterProviderRequest extends RegisterUserRequest {
  businessName: string
}

export interface UserResponse {
  id: string
  fullName: string
  email: string
  cellphone: string
  role: Role
  enabled: boolean
  createdAt: string
}

export interface ProviderResponse {
  providerId: string
  userId: string
  businesses: { id: string; name: string }[]
}

export interface MfaSetupResponse {
  otpauthUri: string
  alreadyEnabled: boolean
}

export interface Page<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  message?: string
}

export interface BusinessItem {
  id: string
  name: string
}

export interface ServiceItem {
  id: string
  name: string
  description?: string
  durationMinutes: number
  priceCop: number
}

export interface BusinessDetail {
  id: string
  name: string
  description?: string
  address?: string
  businessType?: string
  phone?: string
  services: ServiceItem[]
  message?: string
}

export interface UpdateBusinessRequest {
  name?: string
  description?: string
  address?: string
  businessType?: string
  phone?: string
}

export interface ServiceResponse {
  id: string
  businessId: string
  name: string
  description?: string
  durationMinutes: number
  priceCop: number
  active: boolean
  createdAt: string
}

export interface ServiceInput {
  name: string
  description?: string
  durationMinutes: number
  priceCop: number
}

export interface AssignedResource {
  id: string
  name: string
  type: ResourceType
  active: boolean
}

export interface Slot {
  start: string
  end: string
  resources: { id: string; name: string }[]
}

export interface ServiceAvailability {
  serviceId: string
  serviceName: string
  date: string
  timezone: string
  durationMinutes: number
  slots: Slot[]
  message?: string
}

export interface ResourceResponse {
  id: string
  businessId: string
  name: string
  type: ResourceType
  active: boolean
  createdAt: string
}

export interface TimeRange {
  start: string
  end: string
}

export interface DaySchedule {
  dayOfWeek: number
  ranges: TimeRange[]
}

export interface WeekSchedule {
  resourceId: string
  timezone: string
  days: DaySchedule[]
}

export interface Closure {
  id: string
  resourceId: string
  start: string
  end: string
  fullDay: boolean
  reason?: string
  createdAt: string
}

export interface DeactivationResult {
  resourceId?: string
  serviceId?: string
  name: string
  active: boolean
  cancelledBookings: number
}

export interface CreateBookingRequest {
  serviceId: string
  date: string
  startTime: string
  endTime: string
  resourceId?: string
}

export interface BookingItem {
  id: string
  status: BookingStatus
  serviceId: string
  serviceName: string
  businessId: string
  businessName: string
  resourceId?: string
  resourceName?: string
  date: string
  startTime: string
  endTime: string
  priceCop: number
  cancelOrigin?: string
  cancelReason?: string
  cancelledAt?: string
  createdAt: string
}

export interface BusinessBookingItem extends Omit<BookingItem, 'businessId' | 'businessName'> {
  clientId?: string
  clientName: string
  clientEmail?: string
}

export interface BookingsByStatusReport {
  from: string
  to: string
  confirmed: number
  cancelled: number
  completed: number
  total: number
  cancelledByOrigin: Record<string, number>
  message?: string
}

export interface ResourceOccupancyReport {
  from: string
  to: string
  resources: {
    resourceId: string
    name: string
    type: ResourceType
    availableMinutes: number
    bookedMinutes: number
    occupancyPercent: number | null
  }[]
  availableMinutes: number
  bookedMinutes: number
  occupancyPercent: number | null
  message?: string
}

export interface PeriodOccupancy {
  start: string
  end: string
  availableMinutes: number
  bookedMinutes: number
  occupancyPercent: number | null
}

export interface BusinessOccupancyReport {
  from: string
  to: string
  groupBy: 'DAY' | 'WEEK'
  periods: PeriodOccupancy[]
  highestDemand: PeriodOccupancy | null
  lowestDemand: PeriodOccupancy | null
  occupancyPercent: number | null
  message?: string
}

export interface TopServicesReport {
  from: string
  to: string
  services: { rank: number; serviceId: string; serviceName: string; bookings: number; cancelled: number }[]
  message?: string
}

export interface BookingValueReport {
  from: string
  to: string
  currency: string
  completedValue: number
  confirmedValue: number
  totalValue: number
  cancelledValue: number
  note: string
  message?: string
}

export interface PlatformSummaryReport {
  from: string
  to: string
  activeBusinesses: number
  confirmed: number
  cancelled: number
  completed: number
  totalBookings: number
  availableMinutes: number
  bookedMinutes: number
  occupancyPercent: number | null
  message?: string
}
