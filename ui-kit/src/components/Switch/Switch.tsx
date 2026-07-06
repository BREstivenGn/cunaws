import { useState } from 'react'

export function Switch({ label, defaultChecked = false }: { label: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked)

  return (
    <label className="flex items-center gap-150 font-text text-ui-body-m text-midnight-navy">
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => setChecked((c) => !c)}
        className={`relative h-6 w-10 rounded-full transition-colors duration-100 ${
          checked ? 'bg-atlassian-blue' : 'bg-ash-gray'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-100 ${
            checked ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </button>
      {label}
    </label>
  )
}
