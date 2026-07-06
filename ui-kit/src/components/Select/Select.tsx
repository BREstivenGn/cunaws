import { useState, useRef } from 'react'
import { useClickAway } from '../ClickAwayListener/useClickAway.ts'

export function Select({ label, options }: { label: string; options: string[] }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(options[0])
  const ref = useRef<HTMLDivElement>(null)
  useClickAway(ref, () => setOpen(false))

  return (
    <div ref={ref} className="relative flex flex-col gap-050">
      <label className="font-text text-ui-body-s font-medium text-muted-indigo">{label}</label>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between rounded-medium border border-carbon-edge bg-white px-150 py-100 font-text text-ui-body-m text-midnight-navy"
      >
        {value}
        <span className={`transition-transform duration-100 ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <ul className="absolute top-full z-10 mt-050 w-full rounded-large border border-fog-white bg-white py-050 shadow-overlay">
          {options.map((option) => (
            <li
              key={option}
              onClick={() => {
                setValue(option)
                setOpen(false)
              }}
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
