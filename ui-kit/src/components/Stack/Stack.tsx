import type { ReactNode } from 'react'

const gapTokens = {
  '050': 'gap-050',
  '100': 'gap-100',
  '150': 'gap-150',
  '200': 'gap-200',
  '300': 'gap-300',
  '400': 'gap-400',
} as const

const alignTokens = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
} as const

type StackProps = {
  direction?: 'row' | 'column'
  gap?: keyof typeof gapTokens
  wrap?: boolean
  align?: 'start' | 'center' | 'end' | 'stretch'
  children: ReactNode
  className?: string
}

export function Stack({
  direction = 'column',
  gap = '200',
  wrap = false,
  align = 'stretch',
  children,
  className,
}: StackProps) {
  return (
    <div
      className={`flex ${direction === 'row' ? 'flex-row' : 'flex-col'} ${wrap ? 'flex-wrap' : ''} ${alignTokens[align]} ${gapTokens[gap]} ${className ?? ''}`}
    >
      {children}
    </div>
  )
}
