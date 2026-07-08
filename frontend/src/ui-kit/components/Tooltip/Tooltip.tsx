import { useState } from 'react'
import type { ReactElement } from 'react'

export function Tooltip({ label, children }: { label: string; children: ReactElement }) {
  const [visible, setVisible] = useState(false)

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      <span
        className={`absolute bottom-full left-1/2 mb-050 -translate-x-1/2 whitespace-nowrap rounded-small bg-midnight-navy px-100 py-050 font-text text-ui-body-s text-white transition-opacity duration-100 ${
          visible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {label}
      </span>
    </span>
  )
}
