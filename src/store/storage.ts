import type { AppState } from '../types'
import { createInitialState } from '../data/seed'

export const STORAGE_KEY = 'northside-barbers-data'

// localStorage / sessionStorage can be blocked (private mode, page opened in a sandboxed iframe...),
// so every access is in try/catch and the app works also without saving
export function readItem(key: string, session = false) {
  try {
    return (session ? sessionStorage : localStorage).getItem(key)
  } catch {
    return null
  }
}

export function writeItem(key: string, value: string, session = false) {
  try {
    ;(session ? sessionStorage : localStorage).setItem(key, value)
  } catch (err) {
    console.warn('Could not save data', err)
  }
}

export function removeItem(key: string, session = false) {
  try {
    ;(session ? sessionStorage : localStorage).removeItem(key)
  } catch {
    // nothing to do
  }
}

function isValidState(data: unknown): data is AppState {
  if (typeof data !== 'object' || data === null) return false
  const d = data as Record<string, unknown>
  return (
    Array.isArray(d.services) &&
    Array.isArray(d.barbers) &&
    Array.isArray(d.bookings) &&
    Array.isArray(d.myBookingIds)
  )
}

export function loadState(): AppState {
  try {
    const raw = readItem(STORAGE_KEY)
    if (!raw) return createInitialState()

    const data: unknown = JSON.parse(raw)
    // if somebody changed the data by hand and broke it, start again with default data
    if (!isValidState(data)) return createInitialState()
    return data
  } catch {
    return createInitialState()
  }
}

export function saveState(state: AppState) {
  writeItem(STORAGE_KEY, JSON.stringify(state))
}
