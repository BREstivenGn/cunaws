import { useState } from 'react'

// NOTA (copia local, no upstream): se agregaron value/onChange/readOnly
// opcionales para poder usarlo como input controlado (calificar sesion) o
// como display de solo lectura (rating de un tutor en el listado).
export function Rating({
  defaultValue = 0,
  max = 5,
  value,
  onChange,
  readOnly = false,
}: {
  defaultValue?: number
  max?: number
  value?: number
  onChange?: (value: number) => void
  readOnly?: boolean
}) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const currentValue = value ?? internalValue
  const [hover, setHover] = useState<number | null>(null)

  return (
    <div className="flex gap-050" onMouseLeave={() => !readOnly && setHover(null)}>
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => {
            if (readOnly) return
            setInternalValue(star)
            onChange?.(star)
          }}
          onMouseEnter={() => !readOnly && setHover(star)}
          className={`text-ui-heading-l leading-none transition-colors duration-100 ${
            readOnly ? 'cursor-default' : ''
          } ${(hover ?? currentValue) >= star ? 'text-taxicab-yellow' : 'text-ash-gray'}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
