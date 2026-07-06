import { useState } from 'react'
import type { ReactNode } from 'react'

type Tab = {
  label: string
  content: ReactNode
}

export function Tabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className="flex gap-300 border-b border-fog-white">
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            onClick={() => setActive(i)}
            className={`border-b-2 py-150 font-text text-ui-body-m font-medium transition-colors duration-100 ${
              active === i
                ? 'border-atlassian-blue text-atlassian-blue'
                : 'border-transparent text-muted-indigo'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="py-300">{tabs[active].content}</div>
    </div>
  )
}
