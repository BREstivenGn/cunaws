import type { ReactNode } from 'react'

export function Paper({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-large bg-white p-300 shadow-raised ${className ?? ''}`}>{children}</div>
  )
}
