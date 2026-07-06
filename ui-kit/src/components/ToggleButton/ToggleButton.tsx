import { useState } from 'react'

export function ToggleButtonGroup({ options }: { options: string[] }) {
  const [selected, setSelected] = useState(options[0])

  return (
    <div className="inline-flex overflow-hidden rounded-medium border border-carbon-edge">
      {options.map((option, i) => (
        <button
          key={option}
          onClick={() => setSelected(option)}
          className={`px-200 py-100 font-text text-ui-body-m font-medium transition-colors duration-100 ${
            i > 0 ? 'border-l border-l-carbon-edge' : ''
          } ${selected === option ? 'bg-atlassian-blue text-white' : 'bg-white text-midnight-navy'}`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
