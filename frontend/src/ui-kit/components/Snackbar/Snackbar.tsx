type SnackbarProps = {
  open: boolean
  message: string
  actionLabel?: string
  onAction?: () => void
}

export function Snackbar({ open, message, actionLabel, onAction }: SnackbarProps) {
  return (
    <div
      className={`fixed bottom-200 left-1/2 z-50 flex -translate-x-1/2 items-center gap-200 rounded-large bg-midnight-navy px-200 py-150 text-white shadow-overlay transition-all duration-[250ms] ease-[cubic-bezier(0,0.4,0,1)] ${
        open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <span className="font-text text-ui-body-m">{message}</span>
      {actionLabel && (
        <button onClick={onAction} className="font-text text-ui-body-m font-medium text-taxicab-yellow">
          {actionLabel}
        </button>
      )}
    </div>
  )
}
