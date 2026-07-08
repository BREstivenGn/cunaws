import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Avatar } from '../ui-kit/components/Avatar/Avatar.tsx'
import { Button } from '../ui-kit/components/Button/Button.tsx'
import { useAuth } from '../hooks/useAuth.tsx'

const links = [
  { to: '/tutores', label: 'Tutores' },
  { to: '/solicitar', label: 'Solicitar tutoria' },
  { to: '/mis-sesiones', label: 'Mis sesiones' },
]

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

// Navbar propio de la app (el del ui-kit trae contenido editorial hardcodeado).
// Sigue foundations: altura fija, borde inferior 1px, link activo con
// border-width-selected (2px) y color de marca, tipografia ui-body-m.
export function AppNavbar() {
  const { identity, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-40 border-b border-fog-white bg-white">
      <nav className="mx-auto flex h-14 max-w-page items-center justify-between px-300 font-text">
        <Link to="/" className="flex items-center gap-100 font-display font-bold text-midnight-navy">
          <span className="h-0 w-0 border-x-8 border-b-[14px] border-x-transparent border-b-atlassian-blue" />
          CUN Tutorias
        </Link>

        <ul className="m-0 flex h-full list-none items-stretch gap-300 p-0">
          {links.map((link) => (
            <li key={link.to} className="flex items-stretch">
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center border-b-2 px-050 text-ui-body-m transition-colors duration-100 ${
                    isActive
                      ? 'border-atlassian-blue font-medium text-atlassian-blue'
                      : 'border-transparent text-midnight-navy hover:text-atlassian-blue'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {identity ? (
          <div className="flex items-center gap-150">
            <div className="flex items-center gap-100">
              <Avatar initials={initialsOf(identity.name)} size="sm" />
              <span className="hidden text-ui-body-s font-medium text-muted-indigo md:inline">
                {identity.name}
              </span>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              Salir
            </Button>
          </div>
        ) : (
          <Link to="/login">
            <Button>Ingresar</Button>
          </Link>
        )}
      </nav>
    </header>
  )
}
