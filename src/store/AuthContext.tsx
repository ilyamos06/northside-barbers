import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { checkCredentials } from '../utils/auth'
import { readItem, removeItem, writeItem } from './storage'

const SESSION_KEY = 'northside-admin'

interface AuthContextValue {
  isAdmin: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  // sessionStorage -> admin is logged out after closing the browser tab
  const [isAdmin, setIsAdmin] = useState(() => readItem(SESSION_KEY, true) === '1')

  async function login(username: string, password: string) {
    const ok = await checkCredentials(username, password)
    if (ok) {
      writeItem(SESSION_KEY, '1', true)
      setIsAdmin(true)
    }
    return ok
  }

  function logout() {
    removeItem(SESSION_KEY, true)
    setIsAdmin(false)
  }

  return (
    <AuthContext.Provider value={{ isAdmin, login, logout }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
