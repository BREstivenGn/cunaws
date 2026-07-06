import { useState } from 'react'

export function Rating({ defaultValue = 0, max = 5 }: { defaultValue?: number; max?: number }) {
  const [value, setValue] = useState(defaultValue)
  const [hover, setHover] = useState<number | null>(null)

  return (
    <div className="flex gap-050" onMouseLeave={() => setHover(null)}>
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          onClick={() => setValue(star)}
          onMouseEnter={() => setHover(star)}
          className={`text-ui-heading-l leading-none transition-colors duration-100 ${
            (hover ?? value) >= star ? 'text-taxicab-yellow' : 'text-ash-gray'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
