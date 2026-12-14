export type Category = 'hair' | 'beard' | 'combo' | 'other'

export interface Service {
  id: string
  name: string
  category: Category
  price: number // CZK
  duration: number // minutes
  description: string
}

export interface Barber {
  id: string
  name: string
  role: string
  experience: number // years
  bio: string
  photo: string
  workDays: number[] // 0 = Sunday ... 6 = Saturday
  specialties: string[]
}

export type BookingStatus = 'booked' | 'done' | 'cancelled'

export interface Booking {
  id: string
  serviceId: string
  barberId: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  customerName: string
  phone: string
  email: string
  note: string
  status: BookingStatus
  createdAt: string
}

export interface AppState {
  services: Service[]
  barbers: Barber[]
  bookings: Booking[]
  myBookingIds: string[] // bookings created in this browser
}
