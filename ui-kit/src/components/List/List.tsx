type ListItem = {
  primary: string
  secondary?: string
  icon?: string
}

export function List({ items }: { items: ListItem[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-center gap-150 border-b border-fog-white px-150 py-150 last:border-b-0"
        >
          {item.icon && (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-tinted text-atlassian-blue">
              {item.icon}
            </span>
          )}
          <div className="flex flex-col">
            <span className="font-text text-ui-body-m text-midnight-navy">{item.primary}</span>
            {item.secondary && (
              <span className="font-text text-ui-body-s text-muted-indigo">{item.secondary}</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
