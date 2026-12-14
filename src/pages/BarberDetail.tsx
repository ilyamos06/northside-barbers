import { Link, useParams } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { dayNames, toDateString } from '../utils/format'
import { getAvailableSlots } from '../utils/slots'

const weekOrder = [1, 2, 3, 4, 5, 6]

export default function BarberDetail() {
  const { id } = useParams()
  const { state } = useApp()
  const barber = state.barbers.find((b) => b.id === id)

  if (!barber) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="page-title mb-4">Barber not found</h1>
        <Link to="/barbers" className="btn-dark">
          Back to barbers
        </Link>
      </div>
    )
  }

  const firstName = barber.name.split(' ')[0]
  const freeToday = getAvailableSlots(toDateString(new Date()), barber, 30, state.bookings, state.services)

  return (
    <div className="container-page py-10">
      <Link to="/barbers" className="text-sm text-stone-500 hover:text-stone-800">
        ← All barbers
      </Link>

      <div className="mt-4 grid gap-10 md:grid-cols-[2fr_3fr]">
        <img
          src={barber.photo}
          alt={barber.name}
          width={600}
          height={750}
          className="aspect-[4/5] w-full rounded bg-stone-200 object-cover"
        />

        <div>
          <h1 className="page-title">{barber.name}</h1>
          <p className="text-stone-500">
            {barber.role} · {barber.experience} years of experience
          </p>
          <p className="mt-4">{barber.bio}</p>

          <h2 className="mt-6 mb-2 font-semibold">Specialties</h2>
          <div className="flex flex-wrap gap-2">
            {barber.specialties.map((s) => (
              <span key={s} className="rounded bg-stone-200 px-3 py-1 text-sm">
                {s}
              </span>
            ))}
          </div>

          <h2 className="mt-6 mb-2 font-semibold">Working days</h2>
          <ul className="grid grid-cols-2 gap-1 text-sm sm:grid-cols-3">
            {weekOrder.map((day) => (
              <li key={day} className={barber.workDays.includes(day) ? '' : 'text-stone-400 line-through'}>
                {dayNames[day]}
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm">
            {freeToday.length > 0
              ? `Free today from ${freeToday[0]}`
              : `${firstName} has no free time today.`}
          </p>

          <Link to={`/book?barber=${barber.id}`} className="btn-primary mt-4">
            Book with {firstName}
          </Link>
        </div>
      </div>
    </div>
  )
}
