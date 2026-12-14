import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'

const links = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/barbers', label: 'Barbers' },
  { to: '/my-bookings', label: 'My bookings' },
]

function linkClass({ isActive }: { isActive: boolean }) {
  return `block py-2 text-sm uppercase tracking-wider md:py-0 ${
    isActive ? 'text-amber-500' : 'text-stone-300 hover:text-white'
  }`
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { isAdmin } = useAuth()

  return (
    <header className="sticky top-0 z-20 bg-stone-900">
      <nav className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="font-display text-xl uppercase tracking-wider text-white">
          Northside <span className="text-amber-500">Barbers</span>
        </Link>

        <button
          className="text-stone-200 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
          <Link to="/book" className="btn-primary">
            Book now
          </Link>
        </div>
      </nav>

      {open && (
        <div className="border-t border-stone-700 px-4 pb-4 md:hidden" onClick={() => setOpen(false)}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
          <Link to="/book" className="btn-primary mt-3 w-full">
            Book now
          </Link>
        </div>
      )}
    </header>
  )
}
