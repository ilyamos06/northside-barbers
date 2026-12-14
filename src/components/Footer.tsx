import { Link } from 'react-router-dom'
import OpeningHours from './OpeningHours'

export default function Footer() {
  return (
    <footer className="mt-16 bg-stone-900 text-stone-300">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg uppercase tracking-wider text-white">Northside Barbers</p>
          <p className="mt-2 text-sm">Vinohradská 48, Praha 2</p>
          <p className="text-sm">+420 721 456 789</p>
          <p className="text-sm">hello@northside-barbers.cz</p>
        </div>
        <div>
          <p className="mb-2 font-semibold text-white">Opening hours</p>
          <OpeningHours dark />
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">Links</p>
          <Link to="/book" className="block py-1 hover:text-white">Book a visit</Link>
          <Link to="/my-bookings" className="block py-1 hover:text-white">My bookings</Link>
          <Link to="/admin" className="block py-1 hover:text-white">Admin</Link>
        </div>
      </div>
      <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} Northside Barbers · Photos from{' '}
        <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline">
          Unsplash
        </a>
      </div>
    </footer>
  )
}
