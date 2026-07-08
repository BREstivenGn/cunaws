import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.tsx'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { identity } = useAuth()
  if (!identity) return <Navigate to="/login" replace />
  return children
}
