import type { ReactNode } from 'react'

const colsTokens = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
} as const

const gapTokens = {
  '100': 'gap-100',
  '150': 'gap-150',
  '200': 'gap-200',
  '300': 'gap-300',
} as const

type GridProps = {
  cols?: keyof typeof colsTokens
  gap?: keyof typeof gapTokens
  autoFit?: boolean
  children: ReactNode
  className?: string
}

export function Grid({ cols = 3, gap = '200', autoFit = false, children, className }: GridProps) {
  return (
    <div
      className={`grid ${autoFit ? 'grid-cols-[repeat(auto-fit,minmax(220px,1fr))]' : colsTokens[cols]} ${gapTokens[gap]} ${className ?? ''}`}
    >
      {children}
    </div>
  )
}
