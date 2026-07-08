import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../ui-kit/components/Button/Button.tsx'
import { TextField } from '../ui-kit/components/TextField/TextField.tsx'
import { Rating } from '../ui-kit/components/Rating/Rating.tsx'
import { Alert } from '../ui-kit/components/Alert/Alert.tsx'
import { Paper } from '../ui-kit/components/Paper/Paper.tsx'
import { Avatar } from '../ui-kit/components/Avatar/Avatar.tsx'
import { useAuth } from '../hooks/useAuth.tsx'
import { useReveal } from '../hooks/useReveal.ts'
import { api } from '../hooks/useApi.ts'
import type { CompleteSessionBody, TutoringSession } from '../types/api.ts'

const ratingLabels: Record<number, string> = {
  1: 'Muy mala',
  2: 'Mala',
  3: 'Aceptable',
  4: 'Buena',
  5: 'Excelente',
}

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function RateSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const { identity } = useAuth()
  const navigate = useNavigate()
  const scope = useReveal<HTMLDivElement>()
  const [session, setSession] = useState<TutoringSession | null>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!identity || !sessionId) return
    api
      .get<{ sessions: TutoringSession[] }>(
        `/sessions?studentId=${encodeURIComponent(identity.studentId)}`,
      )
      .then((data) => setSession(data.sessions.find((s) => s.sessionId === sessionId) ?? null))
      .catch(() => setSession(null))
  }, [identity, sessionId])

  async function handleSubmit() {
    if (!sessionId) return
    setSubmitting(true)
    setError(null)
    try {
      const body: CompleteSessionBody = {
        studentRating: rating,
        comment: comment.trim() || undefined,
      }
      await api.post(`/sessions/${sessionId}/complete`, body)
      navigate('/mis-sesiones')
    } catch (err) {
      setError((err as Error).message)
      setSubmitting(false)
    }
  }

  return (
    <div ref={scope} className="mx-auto flex max-w-[480px] flex-col gap-400 px-300 py-600">
      <header data-reveal className="flex flex-col gap-100">
        <h1 className="m-0 font-display text-ui-heading-xl font-bold text-midnight-navy">
          Calificar sesion
        </h1>
        <p className="m-0 text-ui-body-l text-muted-indigo">
          La calificacion construye la reputacion del tutor y mejora el matching para todos.
        </p>
      </header>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div data-reveal>
        <Paper className="flex flex-col gap-300">
          {session && (
            <div className="flex items-center gap-150 border-b border-fog-white pb-200">
              <Avatar initials={initialsOf(session.tutorName ?? '?')} />
              <div className="flex flex-col gap-025">
                <span className="font-display text-ui-heading-s font-bold text-midnight-navy">
                  {session.tutorName}
                </span>
                <span className="text-ui-body-s text-muted-indigo">
                  {session.subject} ·{' '}
                  {new Date(session.createdAt).toLocaleDateString('es-CO', {
                    day: 'numeric',
                    month: 'long',
                  })}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-100">
            <span className="font-text text-ui-body-s font-medium text-muted-indigo">
              Como estuvo la tutoria
            </span>
            <div className="flex items-center gap-150">
              <Rating value={rating} onChange={setRating} />
              <span className="text-ui-body-m font-medium text-midnight-navy">
                {ratingLabels[rating]}
              </span>
            </div>
          </div>

          <TextField
            label="Comentario (opcional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Que destacarias de la sesion"
          />

          <div className="flex gap-100">
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Enviando...' : 'Enviar calificacion'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/mis-sesiones')}>
              Cancelar
            </Button>
          </div>
        </Paper>
      </div>
    </div>
  )
}
