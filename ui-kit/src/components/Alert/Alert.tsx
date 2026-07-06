import type { ReactNode } from 'react'

type Severity = 'info' | 'success' | 'warning' | 'error'

const severityStyles: Record<Severity, string> = {
  info: 'bg-surface-tinted text-atlassian-blue',
  success: 'bg-success-subtle text-success-bold',
  warning: 'bg-warning-subtle text-warning-bold',
  error: 'bg-danger-subtle text-danger-bold',
}

type AlertProps = {
  severity?: Severity
  children: ReactNode
  onClose?: () => void
}

export function Alert({ severity = 'info', children, onClose }: AlertProps) {
  return (
    <div
      className={`flex items-center justify-between gap-200 rounded-medium px-200 py-150 font-text text-ui-body-m ${severityStyles[severity]}`}
    >
      <span>{children}</span>
      {onClose && (
        <button onClick={onClose} className="font-medium opacity-70 hover:opacity-100">
          ✕
        </button>
      )}
    </div>
  )
}
