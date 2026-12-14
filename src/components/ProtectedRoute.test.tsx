import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../store/AuthContext'
import ProtectedRoute from './ProtectedRoute'

function renderAdmin() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<p>Admin page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('ProtectedRoute', () => {
  it('redirects to login when user is not admin', () => {
    renderAdmin()
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('shows admin page when user is logged in', () => {
    sessionStorage.setItem('northside-admin', '1')
    renderAdmin()
    expect(screen.getByText('Admin page')).toBeInTheDocument()
  })
})
