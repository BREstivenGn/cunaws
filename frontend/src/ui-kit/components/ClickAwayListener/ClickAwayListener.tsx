import { useRef } from 'react'
import type { ReactElement } from 'react'
import { useClickAway } from './useClickAway.ts'

type ClickAwayListenerProps = {
  onClickAway: () => void
  children: ReactElement
}

export function ClickAwayListener({ onClickAway, children }: ClickAwayListenerProps) {
  const ref = useRef<HTMLDivElement>(null)
  useClickAway(ref, onClickAway)

  return <div ref={ref}>{children}</div>
}
