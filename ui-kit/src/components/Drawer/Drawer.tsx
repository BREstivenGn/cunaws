import type { ReactNode } from 'react'

type DrawerProps = {
  open: boolean
  onClose: () => void
  side?: 'left' | 'right'
  children: ReactNode
}

export function Drawer({ open, onClose, side = 'left', children }: DrawerProps) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-midnight-navy transition-opacity duration-[250ms] ease-[cubic-bezier(0.4,1,0.6,1)] ${
          open ? 'opacity-40' : 'opacity-0'
        }`}
      />
      <div
        className={`absolute top-0 ${side === 'left' ? 'left-0' : 'right-0'} h-full w-[280px] bg-white p-300 shadow-overlay transition-transform duration-[250ms] ease-[cubic-bezier(0,0.4,0,1)] ${
          open ? 'translate-x-0' : side === 'left' ? '-translate-x-full' : 'translate-x-full'
        }`}
      >
        {children}
      </div>
    </div>
  )
}
