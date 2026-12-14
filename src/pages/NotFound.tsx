import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="font-display text-7xl text-stone-300">404</p>
      <h1 className="page-title mt-2 mb-6">Page not found</h1>
      <Link to="/" className="btn-dark">
        Go home
      </Link>
    </div>
  )
}
