import type { BookingStatus } from '../types'

const styles: Record<BookingStatus, string> = {
  booked: 'bg-amber-100 text-amber-800',
  done: 'bg-green-100 text-green-800',
  cancelled: 'bg-stone-200 text-stone-600',
}

export default function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  )
}
