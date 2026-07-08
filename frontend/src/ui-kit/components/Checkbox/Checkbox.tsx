import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

type CheckboxProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
}

export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  const id = useId()
  return (
    <label htmlFor={id} className="flex items-center gap-100 font-text text-ui-body-m text-midnight-navy">
      <input
        id={id}
        type="checkbox"
        className={`h-4 w-4 accent-atlassian-blue ${className ?? ''}`}
        {...rest}
      />
      {label}
    </label>
  )
}
