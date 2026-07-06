import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
}

const variants = {
  primary: 'bg-atlassian-blue text-white hover:opacity-90',
  secondary: 'bg-transparent text-midnight-navy px-050 hover:underline',
  ghost: 'bg-transparent text-midnight-navy border border-midnight-navy hover:opacity-80',
}

export function Button({ variant = 'primary', className, ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-medium px-250 py-100 font-text text-ui-body-m font-medium cursor-pointer transition-opacity duration-100 ${variants[variant]} ${className ?? ''}`}
      {...rest}
    />
  )
}
