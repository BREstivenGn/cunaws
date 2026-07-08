import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { clearIdentity, getIdentity, setIdentity, type Identity } from '../lib/storage.ts'

type AuthContextValue = {
  identity: Identity | null
  login: (identity: Identity) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentityState] = useState<Identity | null>(() => getIdentity())

  const login = useCallback((identity: Identity) => {
    setIdentity(identity)
    setIdentityState(identity)
  }, [])

  const logout = useCallback(() => {
    clearIdentity()
    setIdentityState(null)
  }, [])

  return <AuthContext.Provider value={{ identity, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
