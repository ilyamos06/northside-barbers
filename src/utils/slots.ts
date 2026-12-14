import type { Barber, Booking, Service } from '../types'
import { parseDate, toDateString } from './format'

export const SLOT_STEP = 30 // minutes

// [open, close] for each day of week, null = closed
export const OPENING_HOURS: Record<number, [string, string] | null> = {
  0: null,
  1: ['09:00', '19:00'],
  2: ['09:00', '19:00'],
  3: ['09:00', '19:00'],
  4: ['09:00', '19:00'],
  5: ['09:00', '19:00'],
  6: ['10:00', '16:00'],
}

export function timeToMinutes(time: string) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function minutesToTime(minutes: number) {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0')
  const m = String(minutes % 60).padStart(2, '0')
  return `${h}:${m}`
}

export function getDayOfWeek(date: string) {
  return parseDate(date).getDay()
}

export function isShopOpen(date: string) {
  return OPENING_HOURS[getDayOfWeek(date)] !== null
}

export function getServiceDuration(serviceId: string, services: Service[]) {
  // if the service was deleted we still count with 30 min
  return services.find((s) => s.id === serviceId)?.duration ?? SLOT_STEP
}

export function getAvailableSlots(
  date: string,
  barber: Barber,
  duration: number,
  bookings: Booking[],
  services: Service[],
  now: Date = new Date(),
): string[] {
  const hours = OPENING_HOURS[getDayOfWeek(date)]
  if (!hours || !barber.workDays.includes(getDayOfWeek(date))) return []

  const today = toDateString(now)
  if (date < today) return []

  const open = timeToMinutes(hours[0])
  const close = timeToMinutes(hours[1])
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  const taken = bookings
    .filter((b) => b.barberId === barber.id && b.date === date && b.status === 'booked')
    .map((b) => {
      const start = timeToMinutes(b.time)
      return { start, end: start + getServiceDuration(b.serviceId, services) }
    })

  const slots: string[] = []
  for (let start = open; start + duration <= close; start += SLOT_STEP) {
    const end = start + duration
    if (date === today && start <= nowMinutes) continue

    const collides = taken.some((t) => start < t.end && t.start < end)
    if (!collides) slots.push(minutesToTime(start))
  }
  return slots
}
