import { useState } from 'react'

export function Slider({ label, min = 0, max = 100, defaultValue = 50 }: { label: string; min?: number; max?: number; defaultValue?: number }) {
  const [value, setValue] = useState(defaultValue)

  return (
    <div className="flex flex-col gap-100">
      <div className="flex justify-between font-text text-ui-body-s font-medium text-muted-indigo">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-fog-white accent-atlassian-blue"
      />
    </div>
  )
}
