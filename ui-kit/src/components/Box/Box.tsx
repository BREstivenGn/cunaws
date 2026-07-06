import type { ElementType, ComponentPropsWithoutRef } from 'react'

type BoxProps<T extends ElementType> = {
  as?: T
} & ComponentPropsWithoutRef<T>

export function Box<T extends ElementType = 'div'>({ as, ...rest }: BoxProps<T>) {
  const Component = as || 'div'
  return <Component {...rest} />
}
