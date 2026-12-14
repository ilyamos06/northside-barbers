import { useMemo, useState } from 'react'
import { useApp } from '../../store/AppContext'
import type { BookingStatus } from '../../types'
import { formatDate, formatPrice, toDateString } from '../../utils/format'
import AdminNav from '../../components/AdminNav'
import StatusBadge from '../../components/StatusBadge'

export default function AdminDashboard() {
  const { state, dispatch } = useApp()
  const [date, setDate] = useState('')
  const [barberId, setBarberId] = useState('')
  const [status, setStatus] = useState<BookingStatus | ''>('')

  const today = toDateString(new Date())
  const thisMonth = today.slice(0, 7)

  const priceOf = (serviceId: string) => state.services.find((s) => s.id === serviceId)?.price ?? 0

  const stats = useMemo(() => {
    const booked = state.bookings.filter((b) => b.status === 'booked')
    const doneThisMonth = state.bookings.filter((b) => b.status === 'done' && b.date.startsWith(thisMonth))
    return {
      today: booked.filter((b) => b.date === today).length,
      upcoming: booked.filter((b) => b.date >= today).length,
      done: doneThisMonth.length,
      revenue: doneThisMonth.reduce((sum, b) => sum + (state.services.find((s) => s.id === b.serviceId)?.price ?? 0), 0),
    }
  }, [state.bookings, state.services, today, thisMonth])

  const filtered = useMemo(
    () =>
      state.bookings
        .filter((b) => (!date || b.date === date) && (!barberId || b.barberId === barberId) && (!status || b.status === status))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [state.bookings, date, barberId, status],
  )

  function remove(id: string) {
    if (window.confirm('Delete this booking? This cannot be undone.')) {
      dispatch({ type: 'DELETE_BOOKING', id })
    }
  }

  function resetData() {
    if (window.confirm('Reset all data to the default demo data?')) {
      dispatch({ type: 'RESET_DATA' })
    }
  }

  return (
    <div className="container-page py-10">
      <h1 className="page-title mb-6">Admin</h1>
      <AdminNav />

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Today" value={stats.today} />
        <Stat label="Upcoming" value={stats.upcoming} />
        <Stat label="Done this month" value={stats.done} />
        <Stat label="Revenue this month" value={formatPrice(stats.revenue)} />
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="f-date" className="label">Date</label>
          <input id="f-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-barber" className="label">Barber</label>
          <select id="f-barber" className="input" value={barberId} onChange={(e) => setBarberId(e.target.value)}>
            <option value="">All</option>
            {state.barbers.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-status" className="label">Status</label>
          <select id="f-status" className="input" value={status} onChange={(e) => setStatus(e.target.value as BookingStatus | '')}>
            <option value="">All</option>
            <option value="booked">Booked</option>
            <option value="done">Done</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        {(date || barberId || status) && (
          <button
            className="btn-outline"
            onClick={() => {
              setDate('')
              setBarberId('')
              setStatus('')
            }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded bg-white ring-1 ring-stone-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-100 text-stone-600">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Barber</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-stone-500">No bookings</td>
              </tr>
            )}
            {filtered.map((b) => (
              <tr key={b.id} className="border-t border-stone-100">
                <td className="whitespace-nowrap px-4 py-3">
                  {formatDate(b.date)}
                  <br />
                  <span className="text-stone-500">{b.time}</span>
                </td>
                <td className="px-4 py-3">
                  {b.customerName}
                  <br />
                  <span className="text-stone-500">{b.phone}</span>
                </td>
                <td className="px-4 py-3">
                  {state.services.find((s) => s.id === b.serviceId)?.name ?? 'Deleted service'}
                  <br />
                  <span className="text-stone-500">{formatPrice(priceOf(b.serviceId))}</span>
                </td>
                <td className="px-4 py-3">{state.barbers.find((x) => x.id === b.barberId)?.name}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={b.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {b.status === 'booked' && (
                    <>
                      <button
                        className="mr-3 text-green-700 hover:underline"
                        onClick={() => dispatch({ type: 'SET_BOOKING_STATUS', id: b.id, status: 'done' })}
                      >
                        Done
                      </button>
                      <button
                        className="mr-3 text-stone-600 hover:underline"
                        onClick={() => dispatch({ type: 'SET_BOOKING_STATUS', id: b.id, status: 'cancelled' })}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  <button className="text-red-600 hover:underline" onClick={() => remove(b.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button onClick={resetData} className="mt-8 text-sm text-stone-500 underline hover:text-stone-800">
        Reset demo data
      </button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded bg-white p-4 ring-1 ring-stone-200">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  )
}
