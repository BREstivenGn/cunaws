export function LinearProgress({ value = 60 }: { value?: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-fog-white">
      <div
        className="h-full rounded-full bg-atlassian-blue transition-all duration-200"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

export function CircularProgress({ value = 60, size = 48 }: { value?: number; size?: number }) {
  const radius = 20
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="-rotate-90">
      <circle cx="24" cy="24" r={radius} fill="none" stroke="#f0f1f2" strokeWidth="4" />
      <circle
        cx="24"
        cy="24"
        r={radius}
        fill="none"
        stroke="#1868db"
        strokeWidth="4"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  )
}
