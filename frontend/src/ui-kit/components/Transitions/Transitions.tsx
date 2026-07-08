import type { ReactNode } from 'react'

export function Fade({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div className={`transition-opacity duration-200 ${show ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
      {children}
    </div>
  )
}

export function Collapse({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div
      className={`grid transition-all duration-200 ${show ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  )
}
