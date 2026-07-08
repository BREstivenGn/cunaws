import type { ReactNode } from 'react'

export function NotificationBadge({ count, children }: { count: number; children: ReactNode }) {
  return (
    <span className="relative inline-flex">
      {children}
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-atlassian-blue px-050 font-text text-ui-body-s font-medium text-white">
          {count}
        </span>
      )}
    </span>
  )
}
