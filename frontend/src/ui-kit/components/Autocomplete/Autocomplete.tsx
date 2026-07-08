import { useState, useRef, useMemo } from 'react'
import { useClickAway } from '../ClickAwayListener/useClickAway.ts'

// NOTA (copia local, no upstream): se agregaron value/onChange opcionales
// (value precarga el texto, onChange se dispara al seleccionar una opcion)
// para poder usarlo como filtro controlado en la app.
export function Autocomplete({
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
  const [internalQuery, setInternalQuery] = useState(value ?? '')
  const query = value ?? internalQuery
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useClickAway(ref, () => setOpen(false))

  const filtered = useMemo(
    () => options.filter((option) => option.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  )

  const handleSelect = (option: string) => {
    setInternalQuery(option)
    onChange?.(option)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative flex flex-col gap-050">
      <label className="font-text text-ui-body-s font-medium text-muted-indigo">{label}</label>
      <input
        value={query}
        onChange={(e) => {
          setInternalQuery(e.target.value)
          onChange?.(e.target.value)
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
