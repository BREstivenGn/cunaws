import type { ReactNode } from 'react'

type BadgeProps = {
  variant?: 'neutral' | 'brand'
  children: ReactNode
}

const variants = {
  neutral: 'bg-fog-white text-muted-indigo',
  brand: 'bg-surface-tinted text-atlassian-blue',
}

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-small px-150 py-050 font-text text-ui-body-s font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  )
}
