import { Link } from 'react-router-dom'
import type { Service } from '../types'
import { formatDuration, formatPrice } from '../utils/format'

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-stone-200 py-4">
      <div>
        <h3 className="font-semibold text-stone-900">{service.name}</h3>
        {service.description && <p className="text-sm text-stone-600">{service.description}</p>}
        <p className="mt-1 text-xs text-stone-500">{formatDuration(service.duration)}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="font-semibold text-stone-900">{formatPrice(service.price)}</span>
        <Link to={`/book?service=${service.id}`} className="text-sm font-medium text-amber-700 hover:underline">
          Book
        </Link>
      </div>
    </div>
  )
}
