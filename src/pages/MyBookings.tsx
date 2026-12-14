import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import type { Booking } from '../types'
import { formatDate, formatPrice, toDateString } from '../utils/format'
import StatusBadge from '../components/StatusBadge'

type Tab = 'upcoming' | 'past'

function isUpcoming(b: Booking, now: Date) {
  const nowStr = `${toDateString(now)} ${now.toTimeString().slice(0, 5)}`
  return b.status === 'booked' && `${b.date} ${b.time}` >= nowStr
}

export default function MyBookings() {
  const { state, dispatch } = useApp()
  const location = useLocation()
  const newBookingId = (location.state as { newBookingId?: string } | null)?.newBookingId
  const [tab, setTab] = useState<Tab>('upcoming')

  const myBookings = useMemo(() => {
    const now = new Date()
    return state.bookings
      .filter((b) => state.myBookingIds.includes(b.id))
      .filter((b) => (tab === 'upcoming' ? isUpcoming(b, now) : !isUpcoming(b, now)))
      .sort((a, b) => {
        const diff = `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
        return tab === 'upcoming' ? diff : -diff
      })
  }, [state.bookings, state.myBookingIds, tab])

  function cancel(id: string) {
    if (window.confirm('Do you really want to cancel this booking?')) {
      dispatch({ type: 'SET_BOOKING_STATUS', id, status: 'cancelled' })
    }
  }

  return (
    <div className="container-page py-10">
      <h1 className="page-title mb-6">My bookings</h1>

      {newBookingId && state.myBookingIds.includes(newBookingId) && (
        <div className="mb-6 rounded border border-green-300 bg-green-50 p-4 text-green-800" role="status">
          Your booking was created. See you soon!
        </div>
      )}

      <div className="mb-6 flex gap-2">
        {(['upcoming', 'past'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm capitalize ${
              tab === t ? 'bg-stone-900 text-white' : 'bg-white ring-1 ring-stone-300 hover:bg-stone-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {myBookings.length === 0 ? (
        <div className="py-10 text-center">
          <p className="mb-4 text-stone-500">
            {tab === 'upcoming' ? 'You have no upcoming bookings.' : 'No past bookings.'}
          </p>
          <Link to="/book" className="btn-primary">
            Book a visit
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {myBookings.map((b) => {
            const service = state.services.find((s) => s.id === b.serviceId)
            const barber = state.barbers.find((x) => x.id === b.barberId)
            return (
              <li
                key={b.id}
                className={`flex flex-col gap-3 rounded bg-white p-4 ring-1 sm:flex-row sm:items-center sm:justify-between ${
                  b.id === newBookingId ? 'ring-2 ring-amber-500' : 'ring-stone-200'
                }`}
              >
                <div>
                  <p className="font-semibold">
                    {formatDate(b.date)}, {b.time}
                  </p>
                  <p className="text-sm text-stone-600">
                    {service?.name ?? 'Deleted service'} with {barber?.name ?? 'unknown barber'}
                    {service && ` · ${formatPrice(service.price)}`}
                  </p>
                  {b.note && <p className="mt-1 text-sm text-stone-500">Note: {b.note}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={b.status} />
                  {tab === 'upcoming' && (
                    <button onClick={() => cancel(b.id)} className="text-sm text-red-600 hover:underline">
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
