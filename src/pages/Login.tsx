import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'
import { LOCK_TIME, MAX_LOGIN_ATTEMPTS } from '../utils/auth'

export default function Login() {
  const { isAdmin, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/admin'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [loading, setLoading] = useState(false)

  if (isAdmin) return <Navigate to={from} replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (Date.now() < lockedUntil) {
      setError('Too many attempts. Try again in a moment.')
      return
    }
    if (!username.trim() || !password) {
      setError('Enter username and password')
      return
    }

    setLoading(true)
    const ok = await login(username, password)
    setLoading(false)

    if (ok) {
      navigate(from, { replace: true })
      return
    }

    const count = attempts + 1
    setPassword('')
    if (count >= MAX_LOGIN_ATTEMPTS) {
      setAttempts(0)
      setLockedUntil(Date.now() + LOCK_TIME)
      setError('Too many attempts. Login is blocked for 30 seconds.')
    } else {
      setAttempts(count)
      setError('Wrong username or password')
    }
  }

  return (
    <div className="container-page flex justify-center py-16">
      <form onSubmit={handleSubmit} noValidate className="w-full max-w-sm space-y-4 rounded bg-white p-8 ring-1 ring-stone-200">
        <h1 className="page-title text-2xl">Admin login</h1>

        <div>
          <label htmlFor="username" className="label">
            Username
          </label>
          <input
            id="username"
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            maxLength={30}
          />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            maxLength={50}
          />
        </div>

        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-dark w-full" disabled={loading}>
          {loading ? 'Checking...' : 'Log in'}
        </button>
      </form>
    </div>
  )
}
