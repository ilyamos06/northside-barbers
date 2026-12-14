import type { Category, Service } from '../types'

export type FormErrors<T> = Partial<Record<keyof T, string>>

export interface BookingForm {
  serviceId: string
  barberId: string
  date: string
  time: string
  name: string
  phone: string
  email: string
  note: string
}

export interface ServiceForm {
  name: string
  category: Category | ''
  price: string
  duration: string
  description: string
}

const NAME_REGEX = /^[\p{L}][\p{L} .'-]*$/u
const PHONE_REGEX = /^(\+420)? ?\d{3} ?\d{3} ?\d{3}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i

export const MAX_NOTE_LENGTH = 200
export const MAX_BOOKING_DAYS = 30

// remove spaces around and characters that could be used for html injection
export function sanitize(value: string) {
  return value.trim().replace(/[<>]/g, '')
}

export function isValidName(name: string) {
  const value = name.trim()
  return value.length >= 2 && value.length <= 50 && NAME_REGEX.test(value)
}

export function isValidPhone(phone: string) {
  return PHONE_REGEX.test(phone.trim())
}

export function isValidEmail(email: string) {
  const value = email.trim()
  return value.length <= 100 && EMAIL_REGEX.test(value)
}

export function validateBooking(
  form: BookingForm,
  availableSlots: string[],
  today: string,
  maxDate: string,
): FormErrors<BookingForm> {
  const errors: FormErrors<BookingForm> = {}

  if (!form.serviceId) errors.serviceId = 'Select a service'
  if (!form.barberId) errors.barberId = 'Select a barber'

  if (!form.date) {
    errors.date = 'Choose a date'
  } else if (form.date < today) {
    errors.date = 'Date cannot be in the past'
  } else if (form.date > maxDate) {
    errors.date = `You can book max ${MAX_BOOKING_DAYS} days ahead`
  }

  if (!form.time) {
    errors.time = 'Choose a time'
  } else if (!availableSlots.includes(form.time)) {
    errors.time = 'This time is not available anymore'
  }

  if (!form.name.trim()) {
    errors.name = 'Enter your name'
  } else if (!isValidName(form.name)) {
    errors.name = 'Name must have 2-50 letters'
  }

  if (!form.phone.trim()) {
    errors.phone = 'Enter your phone number'
  } else if (!isValidPhone(form.phone)) {
    errors.phone = 'Use format +420 123 456 789'
  }

  if (!form.email.trim()) {
    errors.email = 'Enter your email'
  } else if (!isValidEmail(form.email)) {
    errors.email = 'Email is not valid'
  }

  if (form.note.length > MAX_NOTE_LENGTH) {
    errors.note = `Max ${MAX_NOTE_LENGTH} characters`
  }

  return errors
}

export function validateService(
  form: ServiceForm,
  services: Service[],
  editingId: string | null,
): FormErrors<ServiceForm> {
  const errors: FormErrors<ServiceForm> = {}
  const name = form.name.trim()

  if (name.length < 2 || name.length > 40) {
    errors.name = 'Name must have 2-40 characters'
  } else if (
    services.some((s) => s.id !== editingId && s.name.toLowerCase() === name.toLowerCase())
  ) {
    errors.name = 'Service with this name already exists'
  }

  if (!form.category) errors.category = 'Choose a category'

  const price = Number(form.price)
  if (!form.price || !Number.isInteger(price) || price < 100 || price > 5000) {
    errors.price = 'Price must be a whole number 100-5000'
  }

  const duration = Number(form.duration)
  if (!Number.isInteger(duration) || duration < 15 || duration > 180 || duration % 15 !== 0) {
    errors.duration = 'Duration must be 15-180 min (step 15)'
  }

  if (form.description.trim().length > 150) {
    errors.description = 'Max 150 characters'
  }

  return errors
}

export function hasErrors(errors: object) {
  return Object.keys(errors).length > 0
}
