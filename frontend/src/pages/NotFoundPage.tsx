import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-[440px] flex-col items-center gap-200 px-300 py-1000 text-center">
      <h1 className="font-display text-heading-lg font-medium text-midnight-navy">404</h1>
      <p className="font-text text-ui-body-m text-muted-indigo">Esta pagina no existe.</p>
      <Link to="/" className="font-text text-ui-body-m font-medium text-atlassian-blue">
        Volver al inicio
      </Link>
    </div>
  )
}
