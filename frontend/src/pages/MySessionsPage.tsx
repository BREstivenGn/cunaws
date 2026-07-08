import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../ui-kit/components/Alert/Alert.tsx'
import { Skeleton } from '../ui-kit/components/Skeleton/Skeleton.tsx'
import { Button } from '../ui-kit/components/Button/Button.tsx'
import { Avatar } from '../ui-kit/components/Avatar/Avatar.tsx'
import { Rating } from '../ui-kit/components/Rating/Rating.tsx'
import { StatusChip } from '../components/StatusChip.tsx'
import { useAuth } from '../hooks/useAuth.tsx'
import { useReveal } from '../hooks/useReveal.ts'
import { api } from '../hooks/useApi.ts'
import type { TutoringSession } from '../types/api.ts'

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function MySessionsPage() {
  const { identity } = useAuth()
  const navigate = useNavigate()
  const scope = useReveal<HTMLDivElement>()
  const [sessions, setSessions] = useState<TutoringSession[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!identity) return
    api
      .get<{ sessions: TutoringSession[] }>(
        `/sessions?studentId=${encodeURIComponent(identity.studentId)}`,
      )
      .then((data) => setSessions(data.sessions))
      .catch((err: Error) => setError(err.message))
  }, [identity])

  return (
    <div ref={scope} className="mx-auto flex max-w-page flex-col gap-400 px-300 py-600">
      <header data-reveal className="flex flex-wrap items-end justify-between gap-200">
        <div className="flex flex-col gap-100">
          <h1 className="m-0 font-display text-ui-heading-xl font-bold text-midnight-navy">
            Mis sesiones
          </h1>
          <p className="m-0 text-ui-body-l text-muted-indigo">
            Historial de tutorias de {identity?.name}
          </p>
        </div>
        <Link to="/solicitar">
          <Button>Nueva tutoria</Button>
        </Link>
      </header>

      {error && <Alert severity="error">{error}</Alert>}

      {!sessions && !error && (
        <div data-reveal className="flex flex-col gap-100">
          <Skeleton height="56px" />
          <Skeleton height="56px" />
          <Skeleton height="56px" />
        </div>
      )}

      {sessions && sessions.length === 0 && (
        <div data-reveal className="flex flex-col items-start gap-200">
          <Alert severity="info">
            Todavia no se solicito ninguna tutoria. Solicitar la primera y el sistema asigna el mejor
            tutor disponible.
          </Alert>
          <Link to="/solicitar">
            <Button>Solicitar primera tutoria</Button>
          </Link>
        </div>
      )}

      {sessions && sessions.length > 0 && (
        <div data-reveal className="overflow-hidden rounded-large border border-fog-white bg-white">
          <div className="hidden grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-200 border-b border-fog-white px-300 py-150 md:grid">
            {['Materia', 'Tutor', 'Fecha', 'Estado', 'Accion'].map((col) => (
              <span key={col} className="text-ui-body-s font-medium text-muted-indigo">
                {col}
              </span>
            ))}
          </div>
          {sessions.map((session) => (
            <div
              key={session.sessionId}
              className="grid grid-cols-1 items-center gap-150 border-b border-fog-white px-300 py-200 last:border-b-0 hover:bg-surface-tinted md:grid-cols-[2fr_1.5fr_1fr_1fr_auto] md:gap-200"
            >
              <span className="font-text text-ui-body-m font-medium text-midnight-navy">
                {session.subject}
              </span>
              <span className="flex items-center gap-100 text-ui-body-m text-midnight-navy">
                <Avatar initials={initialsOf(session.tutorName ?? '?')} size="sm" />
                {session.tutorName ?? 'Por asignar'}
              </span>
              <span className="text-ui-body-m text-muted-indigo">
                {new Date(session.createdAt).toLocaleDateString('es-CO', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
              <span>
                <StatusChip status={session.status} />
              </span>
              <span className="flex justify-start md:justify-end">
                {session.status === 'matched' && (
                  <Button
                    variant="ghost"
                    onClick={() => navigate(`/calificar/${session.sessionId}`)}
                  >
                    Calificar
                  </Button>
                )}
                {session.status === 'completed' && session.studentRating != null && (
                  <Rating value={session.studentRating} readOnly />
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
