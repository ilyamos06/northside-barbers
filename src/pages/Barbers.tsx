import { useApp } from '../store/AppContext'
import BarberCard from '../components/BarberCard'

export default function Barbers() {
  const { state } = useApp()

  return (
    <div className="container-page py-10">
      <h1 className="page-title mb-8">Our barbers</h1>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {state.barbers.map((b) => (
          <BarberCard key={b.id} barber={b} />
        ))}
      </div>
    </div>
  )
}
