import type { ReactNode } from 'react'

type DialogProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  actions?: ReactNode
}

export function Dialog({ open, onClose, title, children, actions }: DialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div onClick={onClose} className="absolute inset-0 bg-midnight-navy opacity-40" />
      <div className="relative w-full max-w-[440px] rounded-xlarge bg-white p-300 shadow-overlay">
        <h2 className="mb-150 font-display text-ui-heading-m font-bold">{title}</h2>
        <div className="mb-300 font-text text-ui-body-m text-muted-indigo">{children}</div>
        <div className="flex justify-end gap-100">{actions}</div>
      </div>
    </div>
  )
}
