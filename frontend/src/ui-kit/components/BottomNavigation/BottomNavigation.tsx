import { useState } from 'react'

type NavItem = {
  label: string
  icon: string
}

const defaultItems: NavItem[] = [
  { label: 'Inicio', icon: '⌂' },
  { label: 'Buscar', icon: '⌕' },
  { label: 'Perfil', icon: '☺' },
]

export function BottomNavigation({ items = defaultItems }: { items?: NavItem[] }) {
  const [active, setActive] = useState(0)

  return (
    <nav className="flex h-16 items-stretch border-t border-fog-white bg-white">
      {items.map((item, i) => (
        <button
          key={item.label}
          onClick={() => setActive(i)}
          className={`flex flex-1 flex-col items-center justify-center gap-025 font-text text-ui-body-s ${
            active === i ? 'text-atlassian-blue' : 'text-muted-indigo'
          }`}
        >
          <span aria-hidden className="text-ui-heading-s leading-none">
            {item.icon}
          </span>
          {item.label}
        </button>
      ))}
    </nav>
  )
}
