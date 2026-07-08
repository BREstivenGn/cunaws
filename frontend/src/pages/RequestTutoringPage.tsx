import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui-kit/components/Button/Button.tsx'
import { TextField } from '../ui-kit/components/TextField/TextField.tsx'
import { Select } from '../ui-kit/components/Select/Select.tsx'
import { Dialog } from '../ui-kit/components/Dialog/Dialog.tsx'
import { Alert } from '../ui-kit/components/Alert/Alert.tsx'
import { Paper } from '../ui-kit/components/Paper/Paper.tsx'
import { useAuth } from '../hooks/useAuth.tsx'
import { useReveal } from '../hooks/useReveal.ts'
import { api } from '../hooks/useApi.ts'
import type { CreateTutoringRequestResponse, Tutor } from '../types/api.ts'

export function RequestTutoringPage() {
  const { identity } = useAuth()
  const navigate = useNavigate()
  const scope = useReveal<HTMLDivElement>()
  const [tutors, setTutors] = useState<Tutor[]>([])
  const [subject, setSubject] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CreateTutoringRequestResponse | null>(null)

  useEffect(() => {
    api.get<{ tutors: Tutor[] }>('/tutors').then((data) => {
      setTutors(data.tutors)
      const first = data.tutors[0]?.subjects[0]
      if (first) setSubject(first)
    })
  }, [])

  const subjectOptions = useMemo(
    () =>
      Array.from(new Set(tutors.flatMap((tutor) => tutor.subjects))).sort((a, b) =>
        a.localeCompare(b, 'es'),
      ),
    [tutors],
  )

  const availableCount = useMemo(
    () => tutors.filter((t) => t.available && t.subjects.includes(subject)).length,
    [tutors, subject],
  )

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!identity) return
    setSubmitting(true)
    setError(null)
    try {
      const response = await api.post<CreateTutoringRequestResponse>('/tutoring-requests', {
        studentId: identity.studentId,
        studentName: identity.name,
        subject,
        notes: notes.trim() || undefined,
      })
      setResult(response)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div ref={scope} className="mx-auto flex max-w-[560px] flex-col gap-400 px-300 py-600">
      <header data-reveal className="flex flex-col gap-100">
        <h1 className="m-0 font-display text-ui-heading-xl font-bold text-midnight-navy">
          Solicitar tutoria
        </h1>
        <p className="m-0 text-ui-body-l text-muted-indigo">
          Elegir la materia: el sistema asigna al mejor tutor disponible al instante.
        </p>
      </header>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div data-reveal>
        <Paper>
          <form onSubmit={handleSubmit} className="flex flex-col gap-300">
            {subjectOptions.length > 0 ? (
              <div className="flex flex-col gap-100">
                <Select label="Materia" options={subjectOptions} value={subject} onChange={setSubject} />
                <span className="text-ui-body-s text-muted-indigo">
                  {availableCount > 0
                    ? `${availableCount} ${availableCount === 1 ? 'tutor disponible' : 'tutores disponibles'} en esta materia`
                    : 'Sin tutores disponibles ahora, la solicitud queda en espera'}
                </span>
              </div>
            ) : (
              <Alert severity="info">Cargando materias disponibles...</Alert>
            )}
            <TextField
              label="Que se necesita reforzar (opcional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: limites y derivadas, parcial la proxima semana"
            />
            <Button type="submit" disabled={submitting || !subject}>
              {submitting ? 'Buscando tutor...' : 'Solicitar tutoria'}
            </Button>
          </form>
        </Paper>
      </div>

      <Dialog
        open={result !== null}
        onClose={() => navigate('/mis-sesiones')}
        title={result?.status === 'matched' ? 'Tutor encontrado' : 'Solicitud recibida'}
        actions={<Button onClick={() => navigate('/mis-sesiones')}>Ver mis sesiones</Button>}
      >
        {result?.status === 'matched'
          ? `Se asigno a ${result.tutorName} para ${subject}. Coordinar horario desde Mis sesiones.`
          : 'La solicitud quedo registrada. Se avisara apenas haya un tutor disponible.'}
      </Dialog>
    </div>
  )
}
