import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* min-h-screen so the footer does not jump when the page is loaded (CLS) */}
        <Suspense fallback={<p className="container-page min-h-screen py-16 text-center text-stone-500">Loading...</p>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
