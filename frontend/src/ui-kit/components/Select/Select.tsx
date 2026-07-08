import { useState, useRef } from 'react'
import { useClickAway } from '../ClickAwayListener/useClickAway.ts'

// NOTA (copia local, no upstream): se agregaron value/onChange opcionales,
// controlados con fallback a estado interno, para permitir filtros reales
// en la app. El ui-kit original queda sin tocar.
export function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value?: string
  onChange?: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState(value ?? options[0])
  const currentValue = value ?? internalValue
  const ref = useRef<HTMLDivElement>(null)
  useClickAway(ref, () => setOpen(false))

  const handleSelect = (option: string) => {
    setInternalValue(option)
    onChange?.(option)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative flex flex-col gap-050">
      <label className="font-text text-ui-body-s font-medium text-muted-indigo">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between rounded-medium border border-carbon-edge bg-white px-150 py-100 font-text text-ui-body-m text-midnight-navy"
      >
        {currentValue}
        <span className={`transition-transform duration-100 ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <ul className="absolute top-full z-10 mt-050 w-full rounded-large border border-fog-white bg-white py-050 shadow-overlay">
          {options.map((option) => (
            <li
              key={option}
              onClick={() => handleSelect(option)}
              className="cursor-pointer px-150 py-100 font-text text-ui-body-m text-midnight-navy hover:bg-surface-tinted"
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
