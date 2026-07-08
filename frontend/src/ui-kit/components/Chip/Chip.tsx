export function Chip({ label, onDelete }: { label: string; onDelete?: () => void }) {
  return (
    <span className="inline-flex items-center gap-050 rounded-full bg-fog-white px-150 py-050 font-text text-ui-body-s font-medium text-midnight-navy">
      {label}
      {onDelete && (
        <button onClick={onDelete} className="text-muted-indigo hover:text-midnight-navy">
          ✕
        </button>
      )}
    </span>
  )
}
