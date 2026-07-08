import { useEffect } from 'react'
import type { RefObject } from 'react'

export function useClickAway(ref: RefObject<HTMLElement | null>, onClickAway: () => void) {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClickAway()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [ref, onClickAway])
}
