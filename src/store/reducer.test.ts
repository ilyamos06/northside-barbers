import { describe, expect, it } from 'vitest'
import { appReducer } from './reducer'
import { loadState, saveState, STORAGE_KEY } from './storage'
import { createInitialState } from '../data/seed'
import type { Booking } from '../types'

const newBooking: Booking = {
  id: 'test-1',
  serviceId: 's1',
  barberId: 'b1',
  date: '2026-12-15',
  time: '10:00',
  customerName: 'Jan Novák',
  phone: '777123456',
  email: 'jan@example.com',
  note: '',
  status: 'booked',
  createdAt: '2026-12-14T10:00:00.000Z',
}

describe('appReducer', () => {
  it('adds booking and remembers it as my booking', () => {
    const state = appReducer(createInitialState(), { type: 'ADD_BOOKING', booking: newBooking })
    expect(state.bookings.find((b) => b.id === 'test-1')).toBeDefined()
    expect(state.myBookingIds).toContain('test-1')
  })

  it('changes booking status', () => {
    let state = appReducer(createInitialState(), { type: 'ADD_BOOKING', booking: newBooking })
    state = appReducer(state, { type: 'SET_BOOKING_STATUS', id: 'test-1', status: 'cancelled' })
    expect(state.bookings.find((b) => b.id === 'test-1')?.status).toBe('cancelled')
  })

  it('deletes booking', () => {
    let state = appReducer(createInitialState(), { type: 'ADD_BOOKING', booking: newBooking })
    state = appReducer(state, { type: 'DELETE_BOOKING', id: 'test-1' })
    expect(state.bookings.find((b) => b.id === 'test-1')).toBeUndefined()
    expect(state.myBookingIds).not.toContain('test-1')
  })

  it('adds, updates and deletes service', () => {
    const service = { id: 'x', name: 'Test', category: 'other' as const, price: 200, duration: 15, description: '' }
    let state = appReducer(createInitialState(), { type: 'ADD_SERVICE', service })
    expect(state.services).toContainEqual(service)

    state = appReducer(state, { type: 'UPDATE_SERVICE', service: { ...service, price: 250 } })
    expect(state.services.find((s) => s.id === 'x')?.price).toBe(250)

    state = appReducer(state, { type: 'DELETE_SERVICE', id: 'x' })
    expect(state.services.find((s) => s.id === 'x')).toBeUndefined()
  })

  it('does not change the original state', () => {
    const initial = createInitialState()
    const count = initial.bookings.length
    appReducer(initial, { type: 'ADD_BOOKING', booking: newBooking })
    expect(initial.bookings).toHaveLength(count)
  })
})

describe('storage', () => {
  it('saves and loads state from localStorage', () => {
    const state = appReducer(createInitialState(), { type: 'ADD_BOOKING', booking: newBooking })
    saveState(state)
    expect(loadState().myBookingIds).toEqual(['test-1'])
  })

  it('returns default data when storage is empty or broken', () => {
    expect(loadState().services.length).toBeGreaterThan(0)

    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadState().services.length).toBeGreaterThan(0)

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ services: 'abc' }))
    expect(Array.isArray(loadState().services)).toBe(true)
  })
})
