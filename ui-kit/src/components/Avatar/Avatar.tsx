const sizes = {
  sm: 'h-6 w-6 text-ui-body-s',
  md: 'h-10 w-10 text-ui-body-m',
  lg: 'h-12 w-12 text-ui-heading-s',
}

export function Avatar({ initials, size = 'md' }: { initials: string; size?: keyof typeof sizes }) {
  return (
    <span
      className={`flex items-center justify-center rounded-full bg-atlassian-blue font-text font-medium text-white ${sizes[size]}`}
    >
      {initials}
    </span>
  )
}
