import { describe, expect, it } from 'vitest'
import {
  hasErrors,
  isValidEmail,
  isValidName,
  isValidPhone,
  sanitize,
  validateBooking,
  validateService,
} from './validation'
import type { BookingForm } from './validation'
import { seedServices } from '../data/seed'

const validForm: BookingForm = {
  serviceId: 's1',
  barberId: 'b1',
  date: '2026-12-15',
  time: '10:00',
  name: 'Jan Novák',
  phone: '+420 777 123 456',
  email: 'jan@example.com',
  note: '',
}

describe('basic validators', () => {
  it('checks names', () => {
    expect(isValidName('Jan Novák')).toBe(true)
    expect(isValidName("O'Neil")).toBe(true)
    expect(isValidName('J')).toBe(false)
    expect(isValidName('Jan123')).toBe(false)
    expect(isValidName('<script>')).toBe(false)
  })

  it('checks phone numbers', () => {
    expect(isValidPhone('+420 777 123 456')).toBe(true)
    expect(isValidPhone('777123456')).toBe(true)
    expect(isValidPhone('12345')).toBe(false)
    expect(isValidPhone('+420 abc 123 456')).toBe(false)
  })

  it('checks emails', () => {
    expect(isValidEmail('test@example.com')).toBe(true)
    expect(isValidEmail('test@example')).toBe(false)
    expect(isValidEmail('test example.com')).toBe(false)
  })

  it('sanitizes text', () => {
    expect(sanitize('  hello  ')).toBe('hello')
    expect(sanitize('<b>hi</b>')).toBe('bhi/b')
  })
})

describe('validateBooking', () => {
  const slots = ['10:00', '10:30']

  it('returns no errors for valid form', () => {
    const errors = validateBooking(validForm, slots, '2026-12-14', '2027-01-13')
    expect(hasErrors(errors)).toBe(false)
  })

  it('requires all fields except note', () => {
    const empty = { ...validForm, serviceId: '', barberId: '', date: '', time: '', name: '', phone: '', email: '' }
    const errors = validateBooking(empty, slots, '2026-12-14', '2027-01-13')
    expect(Object.keys(errors)).toEqual(['serviceId', 'barberId', 'date', 'time', 'name', 'phone', 'email'])
  })

  it('does not allow past date or date too far', () => {
    expect(validateBooking({ ...validForm, date: '2026-12-01' }, slots, '2026-12-14', '2027-01-13').date).toBeDefined()
    expect(validateBooking({ ...validForm, date: '2027-02-01' }, slots, '2026-12-14', '2027-01-13').date).toBeDefined()
  })

  it('does not allow time which is not free', () => {
    const errors = validateBooking({ ...validForm, time: '15:00' }, slots, '2026-12-14', '2027-01-13')
    expect(errors.time).toBe('This time is not available anymore')
  })

  it('checks note length', () => {
    const errors = validateBooking({ ...validForm, note: 'a'.repeat(201) }, slots, '2026-12-14', '2027-01-13')
    expect(errors.note).toBeDefined()
  })
})

describe('validateService', () => {
  const form = { name: 'Beard Colour', category: 'beard' as const, price: '400', duration: '30', description: '' }

  it('accepts valid service', () => {
    expect(hasErrors(validateService(form, seedServices, null))).toBe(false)
  })

  it('does not allow duplicate name', () => {
    const errors = validateService({ ...form, name: 'beard trim' }, seedServices, null)
    expect(errors.name).toBeDefined()
  })

  it('allows same name when editing the same service', () => {
    const errors = validateService({ ...form, name: 'Beard Trim' }, seedServices, 's5')
    expect(errors.name).toBeUndefined()
  })

  it('checks price and duration', () => {
    const errors = validateService({ ...form, price: '50', duration: '20' }, seedServices, null)
    expect(errors.price).toBeDefined()
    expect(errors.duration).toBeDefined()
  })
})
