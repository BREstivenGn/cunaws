import type { ReactNode } from 'react'

type CardProps = {
  title: string
  children: ReactNode
}

export function Card({ title, children }: CardProps) {
  return (
    <div className="rounded-large border border-fog-white bg-white p-300">
      <h3 className="mb-100 font-display text-ui-heading-s font-bold">{title}</h3>
      <p className="text-ui-body-m text-muted-indigo">{children}</p>
    </div>
  )
}
