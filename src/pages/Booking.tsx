import { useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { readItem, writeItem } from '../store/storage'
import type { Booking as BookingType } from '../types'
import {
  addDays,
  createId,
  dayNames,
  formatDate,
  formatDuration,
  formatPrice,
  toDateString,
} from '../utils/format'
import { getAvailableSlots, getDayOfWeek, isShopOpen } from '../utils/slots'
import {
  MAX_BOOKING_DAYS,
  MAX_NOTE_LENGTH,
  hasErrors,
  sanitize,
  validateBooking,
} from '../utils/validation'
import type { BookingForm, FormErrors } from '../utils/validation'

const CUSTOMER_KEY = 'northside-customer'

// name, phone and email from the last booking, so the customer doesn't have to write them again
function loadCustomer() {
  try {
    const data = JSON.parse(readItem(CUSTOMER_KEY) ?? '{}')
    return {
      name: typeof data.name === 'string' ? data.name : '',
      phone: typeof data.phone === 'string' ? data.phone : '',
      email: typeof data.email === 'string' ? data.email : '',
    }
  } catch {
    return { name: '', phone: '', email: '' }
  }
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="error-text">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Booking() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const today = toDateString(new Date())
  const maxDate = toDateString(addDays(new Date(), MAX_BOOKING_DAYS))

  const [form, setForm] = useState<BookingForm>(() => {
    const serviceParam = params.get('service') ?? ''
    const barberParam = params.get('barber') ?? ''
    return {
      serviceId: state.services.some((s) => s.id === serviceParam) ? serviceParam : '',
      barberId: state.barbers.some((b) => b.id === barberParam) ? barberParam : '',
      date: '',
      time: '',
      note: '',
      ...loadCustomer(),
    }
  })
  const [errors, setErrors] = useState<FormErrors<BookingForm>>({})

  const service = state.services.find((s) => s.id === form.serviceId)
  const barber = state.barbers.find((b) => b.id === form.barberId)

  const slots = useMemo(() => {
    if (!service || !barber || !form.date) return []
    return getAvailableSlots(form.date, barber, service.duration, state.bookings, state.services)
  }, [service, barber, form.date, state.bookings, state.services])

  function update(field: keyof BookingForm, value: string) {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      // selected time is not valid anymore when service, barber or date changes
      if (field === 'serviceId' || field === 'barberId' || field === 'date') next.time = ''
      return next
    })
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const result = validateBooking(form, slots, today, maxDate)
    setErrors(result)
    if (hasErrors(result)) return

    const booking: BookingType = {
      id: createId(),
      serviceId: form.serviceId,
      barberId: form.barberId,
      date: form.date,
      time: form.time,
      customerName: sanitize(form.name),
      phone: sanitize(form.phone),
      email: sanitize(form.email).toLowerCase(),
      note: sanitize(form.note),
      status: 'booked',
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: 'ADD_BOOKING', booking })

    writeItem(
      CUSTOMER_KEY,
      JSON.stringify({ name: booking.customerName, phone: booking.phone, email: booking.email }),
    )
    navigate('/my-bookings', { state: { newBookingId: booking.id } })
  }

  let slotMessage = ''
  if (!service || !barber || !form.date) {
    slotMessage = 'Choose a service, barber and date first.'
  } else if (!isShopOpen(form.date)) {
    slotMessage = 'We are closed on Sundays.'
  } else if (!barber.workDays.includes(getDayOfWeek(form.date))) {
    slotMessage = `${barber.name.split(' ')[0]} does not work on ${dayNames[getDayOfWeek(form.date)]}.`
  } else if (slots.length === 0) {
    slotMessage = 'No free times on this day.'
  }

  return (
    <div className="container-page py-10">
      <h1 className="page-title mb-8">Book a visit</h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          <section className="space-y-4">
            <h2 className="section-title text-xl">1. Service and barber</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="service" label="Service" error={errors.serviceId}>
                <select
                  id="service"
                  className={`input ${errors.serviceId ? 'input-error' : ''}`}
                  value={form.serviceId}
                  onChange={(e) => update('serviceId', e.target.value)}
                >
                  <option value="">Choose a service</option>
                  {state.services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({formatPrice(s.price)})
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="barber" label="Barber" error={errors.barberId}>
                <select
                  id="barber"
                  className={`input ${errors.barberId ? 'input-error' : ''}`}
                  value={form.barberId}
                  onChange={(e) => update('barberId', e.target.value)}
                >
                  <option value="">Choose a barber</option>
                  {state.barbers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="section-title text-xl">2. Date and time</h2>
            <Field id="date" label="Date" error={errors.date}>
              <input
                id="date"
                type="date"
                className={`input sm:w-60 ${errors.date ? 'input-error' : ''}`}
                min={today}
                max={maxDate}
                value={form.date}
                onChange={(e) => update('date', e.target.value)}
              />
            </Field>

            <div>
              <p className="label">Time</p>
              {slotMessage ? (
                <p className="text-sm text-stone-500">{slotMessage}</p>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {slots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => update('time', time)}
                      className={`rounded border py-2 text-sm ${
                        form.time === time
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-300 bg-white hover:border-stone-500'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              )}
              {errors.time && <p className="error-text">{errors.time}</p>}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="section-title text-xl">3. Your details</h2>
            <Field id="name" label="Name" error={errors.name}>
              <input
                id="name"
                className={`input ${errors.name ? 'input-error' : ''}`}
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                maxLength={50}
                autoComplete="name"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="phone" label="Phone" error={errors.phone}>
                <input
                  id="phone"
                  type="tel"
                  className={`input ${errors.phone ? 'input-error' : ''}`}
                  placeholder="+420 123 456 789"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  maxLength={16}
                  autoComplete="tel"
                />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input
                  id="email"
                  type="email"
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  maxLength={100}
                  autoComplete="email"
                />
              </Field>
            </div>
            <Field id="note" label="Note (optional)" error={errors.note}>
              <textarea
                id="note"
                rows={3}
                className={`input ${errors.note ? 'input-error' : ''}`}
                value={form.note}
                onChange={(e) => update('note', e.target.value)}
              />
              <p className="mt-1 text-right text-xs text-stone-500">
                {form.note.length}/{MAX_NOTE_LENGTH}
              </p>
            </Field>
          </section>

          <button type="submit" className="btn-primary w-full sm:w-auto">
            Confirm booking
          </button>
        </form>

        <aside className="h-fit rounded bg-white p-6 shadow-sm ring-1 ring-stone-200 lg:sticky lg:top-24">
          <h2 className="mb-4 font-semibold">Summary</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Service</dt>
              <dd className="text-right">{service?.name ?? '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Duration</dt>
              <dd>{service ? formatDuration(service.duration) : '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Barber</dt>
              <dd className="text-right">{barber?.name ?? '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Date</dt>
              <dd>{form.date ? formatDate(form.date) : '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Time</dt>
              <dd>{form.time || '-'}</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-stone-200 pt-4 font-semibold">
            <span>Total</span>
            <span>{service ? formatPrice(service.price) : '-'}</span>
          </div>
          <p className="mt-4 text-xs text-stone-500">You pay in the shop, by card or cash.</p>
        </aside>
      </div>
    </div>
  )
}
