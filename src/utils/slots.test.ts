import { describe, expect, it } from 'vitest'
import { getAvailableSlots, minutesToTime, timeToMinutes } from './slots'
import { seedBarbers, seedServices } from '../data/seed'
import type { Booking } from '../types'

const barber = seedBarbers[0] // works Monday - Friday
const monday = new Date(2026, 11, 14, 8, 0) // Monday 14.12.2026 8:00

function booking(time: string, serviceId = 's1', status: Booking['status'] = 'booked'): Booking {
  return {
    id: time,
    serviceId,
    barberId: barber.id,
    date: '2026-12-15',
    time,
    customerName: 'Test',
    phone: '777123456',
    email: 'test@test.cz',
    note: '',
    status,
    createdAt: '',
  }
}

describe('time helpers', () => {
  it('converts time to minutes and back', () => {
    expect(timeToMinutes('09:30')).toBe(570)
    expect(minutesToTime(570)).toBe('09:30')
  })
})

describe('getAvailableSlots', () => {
  it('returns all slots for a free day', () => {
    const slots = getAvailableSlots('2026-12-15', barber, 30, [], seedServices, monday)
    expect(slots[0]).toBe('09:00')
    expect(slots[slots.length - 1]).toBe('18:30')
    expect(slots).toHaveLength(20)
  })

  it('last slot depends on service duration', () => {
    const slots = getAvailableSlots('2026-12-15', barber, 60, [], seedServices, monday)
    expect(slots[slots.length - 1]).toBe('18:00')
  })

  it('returns nothing on Sunday or when barber does not work', () => {
    expect(getAvailableSlots('2026-12-20', barber, 30, [], seedServices, monday)).toEqual([])
    expect(getAvailableSlots('2026-12-19', barber, 30, [], seedServices, monday)).toEqual([]) // saturday
  })

  it('returns nothing for date in the past', () => {
    expect(getAvailableSlots('2026-12-10', barber, 30, [], seedServices, monday)).toEqual([])
  })

  it('skips times that already passed today', () => {
    const now = new Date(2026, 11, 15, 12, 10)
    const slots = getAvailableSlots('2026-12-15', barber, 30, [], seedServices, now)
    expect(slots[0]).toBe('12:30')
  })

  it('removes slots that overlap with a booking', () => {
    // s1 takes 45 min -> 10:00 - 10:45
    const slots = getAvailableSlots('2026-12-15', barber, 30, [booking('10:00')], seedServices, monday)
    expect(slots).toContain('09:30')
    expect(slots).not.toContain('10:00')
    expect(slots).not.toContain('10:30')
    expect(slots).toContain('11:00')
  })

  it('longer service cannot start right before a booking', () => {
    const slots = getAvailableSlots('2026-12-15', barber, 60, [booking('10:00')], seedServices, monday)
    expect(slots).not.toContain('09:30')
    expect(slots).toContain('09:00')
  })

  it('cancelled bookings do not block the time', () => {
    const slots = getAvailableSlots('2026-12-15', barber, 30, [booking('10:00', 's1', 'cancelled')], seedServices, monday)
    expect(slots).toContain('10:00')
  })
})
