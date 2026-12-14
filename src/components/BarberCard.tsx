import { Link } from 'react-router-dom'
import type { Barber } from '../types'

export default function BarberCard({ barber }: { barber: Barber }) {
  return (
    <Link to={`/barbers/${barber.id}`} className="group block">
      <div className="aspect-[4/5] overflow-hidden rounded bg-stone-200">
        <img
          src={barber.photo}
          alt={barber.name}
          loading="lazy"
          width={600}
          height={750}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <h3 className="mt-3 font-semibold text-stone-900">{barber.name}</h3>
      <p className="text-sm text-stone-500">{barber.role}</p>
    </Link>
  )
}
