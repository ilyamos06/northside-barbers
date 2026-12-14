import { OPENING_HOURS } from '../utils/slots'
import { dayNames } from '../utils/format'

// Monday first
const order = [1, 2, 3, 4, 5, 6, 0]

export default function OpeningHours({ dark = false }: { dark?: boolean }) {
  const today = new Date().getDay()

  return (
    <table className="text-sm">
      <tbody>
        {order.map((day) => {
          const hours = OPENING_HOURS[day]
          const highlight = day === today ? (dark ? 'text-white font-semibold' : 'font-semibold text-stone-900') : ''
          return (
            <tr key={day} className={highlight}>
              <td className="pr-6">{dayNames[day]}</td>
              <td>{hours ? `${hours[0]} - ${hours[1]}` : 'Closed'}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
