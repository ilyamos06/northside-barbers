import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AppProvider } from '../store/AppContext'
import { STORAGE_KEY } from '../store/storage'
import { createInitialState } from '../data/seed'
import Booking from './Booking'
import MyBookings from './MyBookings'

function renderBooking(url = '/book') {
  return render(
    <AppProvider initialState={createInitialState()}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/book" element={<Booking />} />
          <Route path="/my-bookings" element={<MyBookings />} />
        </Routes>
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('Booking page', () => {
  beforeEach(() => {
    // only Date is faked, Monday 14.12.2026 8:00
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 14, 8, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows errors when the form is empty', async () => {
    renderBooking()
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(screen.getByText('Select a service')).toBeInTheDocument()
    expect(screen.getByText('Select a barber')).toBeInTheDocument()
    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Enter your phone number')).toBeInTheDocument()
  })

  it('preselects service and barber from url', () => {
    renderBooking('/book?service=s2&barber=b2')
    expect(screen.getByLabelText('Service')).toHaveValue('s2')
    expect(screen.getByLabelText('Barber')).toHaveValue('b2')
  })

  it('shows message when barber does not work that day', () => {
    renderBooking('/book?service=s1&barber=b1')
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-12-19' } })
    expect(screen.getByText('Petr does not work on Saturday.')).toBeInTheDocument()
  })

  it('creates a booking and saves it to localStorage', async () => {
    const user = userEvent.setup()
    renderBooking()

    await user.selectOptions(screen.getByLabelText('Service'), 's2')
    await user.selectOptions(screen.getByLabelText('Barber'), 'b2')
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-12-15' } })
    await user.click(screen.getByRole('button', { name: '10:00' }))
    await user.type(screen.getByLabelText('Name'), 'Jan Novák')
    await user.type(screen.getByLabelText('Phone'), '+420 777 123 456')
    await user.type(screen.getByLabelText('Email'), 'jan@example.com')
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(screen.getByText('Your booking was created. See you soon!')).toBeInTheDocument()

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    const booking = saved.bookings.find((b: { id: string }) => b.id === saved.myBookingIds[0])
    expect(booking).toMatchObject({ serviceId: 's2', barberId: 'b2', date: '2026-12-15', time: '10:00' })
  })
})
