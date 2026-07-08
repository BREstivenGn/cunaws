import type { ReactNode } from 'react'

type AppBarProps = {
  title: string
  actions?: ReactNode
}

export function AppBar({ title, actions }: AppBarProps) {
  return (
    <header className="flex h-14 items-center justify-between bg-midnight-navy px-200 text-white">
      <h1 className="font-display text-ui-heading-m font-bold">{title}</h1>
      <div className="flex items-center gap-150">{actions}</div>
    </header>
  )
}
