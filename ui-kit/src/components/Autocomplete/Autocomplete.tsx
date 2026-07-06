import { useState, useRef, useMemo } from 'react'
import { useClickAway } from '../ClickAwayListener/useClickAway.ts'

export function Autocomplete({ label, options }: { label: string; options: string[] }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useClickAway(ref, () => setOpen(false))

  const filtered = useMemo(
    () => options.filter((option) => option.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  )

  return (
    <div ref={ref} className="relative flex flex-col gap-050">
      <label className="font-text text-ui-body-s font-medium text-muted-indigo">{label}</label>
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        placeholder="Buscar..."
        className="rounded-medium border border-carbon-edge bg-white px-150 py-100 font-text text-ui-body-m text-midnight-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-atlassian-blue"
      />
      {open && filtered.length > 0 && (
        <ul className="absolute top-full z-10 mt-050 w-full rounded-large border border-fog-white bg-white py-050 shadow-overlay">
          {filtered.map((option) => (
            <li
              key={option}
              onClick={() => {
                setQuery(option)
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
