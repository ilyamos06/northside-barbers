import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { Dispatch, ReactNode } from 'react'
import type { AppState } from '../types'
import { appReducer } from './reducer'
import type { Action } from './reducer'
import { loadState, saveState } from './storage'

interface AppContextValue {
  state: AppState
  dispatch: Dispatch<Action>
}

const AppContext = createContext<AppContextValue | null>(null)

interface Props {
  children: ReactNode
  initialState?: AppState // used in tests
}

export function AppProvider({ children, initialState }: Props) {
  const [state, dispatch] = useReducer(appReducer, initialState, (init) => init ?? loadState())

  // every change of the state is saved to localStorage
  useEffect(() => {
    saveState(state)
  }, [state])

  const value = useMemo(() => ({ state, dispatch }), [state])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
