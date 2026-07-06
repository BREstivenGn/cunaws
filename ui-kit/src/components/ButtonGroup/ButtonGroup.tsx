import type { ReactNode } from 'react'

export function ButtonGroup({ children }: { children: ReactNode }) {
  return (
    <div className="inline-flex overflow-hidden rounded-medium border border-atlassian-blue [&>button]:rounded-none [&>button]:border-0 [&>button:not(:last-child)]:border-r [&>button:not(:last-child)]:border-r-atlassian-blue">
      {children}
    </div>
  )
}
