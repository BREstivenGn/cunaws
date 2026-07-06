import { useId, useState } from 'react'

export function RadioGroup({ options, defaultValue }: { options: string[]; defaultValue?: string }) {
  const name = useId()
  const [selected, setSelected] = useState(defaultValue ?? options[0])

  return (
    <div className="flex flex-col gap-100">
      {options.map((option) => (
        <label key={option} className="flex items-center gap-100 font-text text-ui-body-m text-midnight-navy">
          <input
            type="radio"
            name={name}
            checked={selected === option}
            onChange={() => setSelected(option)}
            className="h-4 w-4 accent-atlassian-blue"
          />
          {option}
        </label>
      ))}
    </div>
  )
}
