import { lazy } from 'react'
import { HashRouter, MemoryRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

// every page is a separate chunk, it is loaded only when the user opens it
const Home = lazy(() => import('./pages/Home'))
const Services = lazy(() => import('./pages/Services'))
const Barbers = lazy(() => import('./pages/Barbers'))
const BarberDetail = lazy(() => import('./pages/BarberDetail'))
const Booking = lazy(() => import('./pages/Booking'))
const MyBookings = lazy(() => import('./pages/MyBookings'))
const Login = lazy(() => import('./pages/Login'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminServices = lazy(() => import('./pages/admin/AdminServices'))
const NotFound = lazy(() => import('./pages/NotFound'))

// HashRouter needs a normal address (http, https or file). When the page is shown
// somewhere without it (e.g. preview in an iframe), MemoryRouter is used instead
const hasNormalUrl = ['http:', 'https:', 'file:'].includes(window.location.protocol)
const Router = hasNormalUrl ? HashRouter : MemoryRouter

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="barbers" element={<Barbers />} />
          <Route path="barbers/:id" element={<BarberDetail />} />
          <Route path="book" element={<Booking />} />
          <Route path="my-bookings" element={<MyBookings />} />
          <Route path="login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/services" element={<AdminServices />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  )
}
