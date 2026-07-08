import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  variant?: 'outlined' | 'filled' | 'standard'
}

const variants = {
  outlined: 'border border-carbon-edge bg-white rounded-medium',
  filled: 'border-0 bg-fog-white rounded-t-medium border-b-2 border-b-atlassian-blue',
  standard: 'border-0 border-b border-ash-gray bg-transparent',
}

export function TextField({ label, variant = 'outlined', className, ...rest }: TextFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-050">
      <label htmlFor={id} className="font-text text-ui-body-s font-medium text-muted-indigo">
        {label}
      </label>
      <input
        id={id}
        className={`px-150 py-100 font-text text-ui-body-m text-midnight-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-atlassian-blue ${variants[variant]} ${className ?? ''}`}
        {...rest}
      />
    </div>
  )
}
