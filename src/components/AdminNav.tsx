import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'

function tabClass({ isActive }: { isActive: boolean }) {
  return `border-b-2 pb-2 text-sm font-medium ${
    isActive ? 'border-amber-600 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
  }`
}

export default function AdminNav() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className="mb-8 flex items-end justify-between border-b border-stone-200">
      <div className="flex gap-6">
        <NavLink to="/admin" end className={tabClass}>
          Bookings
        </NavLink>
        <NavLink to="/admin/services" className={tabClass}>
          Services
        </NavLink>
      </div>
      <button onClick={handleLogout} className="pb-2 text-sm text-stone-500 hover:text-stone-900">
        Log out
      </button>
    </div>
  )
}
