import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { Grid } from '../ui-kit/components/Grid/Grid.tsx'
import { Select } from '../ui-kit/components/Select/Select.tsx'
import { Skeleton } from '../ui-kit/components/Skeleton/Skeleton.tsx'
import { Alert } from '../ui-kit/components/Alert/Alert.tsx'
import { Button } from '../ui-kit/components/Button/Button.tsx'
import { TutorCard } from '../components/TutorCard.tsx'
import { useReveal } from '../hooks/useReveal.ts'
import { api } from '../hooks/useApi.ts'
import type { Tutor } from '../types/api.ts'

export function TutorsPage() {
  const scope = useReveal<HTMLDivElement>()
  const gridRef = useRef<HTMLDivElement>(null)
  const [tutors, setTutors] = useState<Tutor[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [subject, setSubject] = useState('Todas')

  useEffect(() => {
    api
      .get<{ tutors: Tutor[] }>('/tutors')
      .then((data) => setTutors(data.tutors))
      .catch((err: Error) => setError(err.message))
  }, [])

  const subjectOptions = useMemo(() => {
    if (!tutors) return ['Todas']
    const unique = new Set(tutors.flatMap((tutor) => tutor.subjects))
    return ['Todas', ...Array.from(unique).sort((a, b) => a.localeCompare(b, 'es'))]
  }, [tutors])

  const filtered = useMemo(() => {
    if (!tutors) return []
    const list = subject === 'Todas' ? tutors : tutors.filter((t) => t.subjects.includes(subject))
    return [...list].sort((a, b) => b.rating - a.rating)
  }, [tutors, subject])

  // Stagger de tarjetas al cargar datos o cambiar el filtro.
  useEffect(() => {
    if (!gridRef.current || filtered.length === 0) return
    const mm = gsap.matchMedia(gridRef)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        gridRef.current!.children,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.25, ease: 'expo.out', stagger: 0.05, clearProps: 'all' },
      )
    })
    return () => mm.revert()
  }, [filtered])

  return (
    <div ref={scope} className="mx-auto flex max-w-page flex-col gap-400 px-300 py-600">
      <header data-reveal className="flex flex-col gap-100">
        <h1 className="m-0 font-display text-ui-heading-xl font-bold text-midnight-navy">
          Tutores disponibles
        </h1>
        <p className="m-0 max-w-[560px] text-ui-body-l text-muted-indigo">
          Pares academicos verificados, ordenados por calificacion. Se puede filtrar por materia y
          solicitar tutoria.
        </p>
      </header>

      <div data-reveal className="flex flex-wrap items-end justify-between gap-200">
        <div className="w-full max-w-[280px]">
          <Select label="Materia" options={subjectOptions} value={subject} onChange={setSubject} />
        </div>
        <Link to="/solicitar">
          <Button>Solicitar tutoria</Button>
        </Link>
      </div>

      {error && (
        <Alert severity="error">
          No se pudieron cargar los tutores. Verificar que el backend este desplegado y la variable
          VITE_API_BASE_URL apunte a la API. Detalle: {error}
        </Alert>
      )}

      {!tutors && !error && (
        <Grid cols={3} gap="300" autoFit>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} variant="rectangular" height="148px" />
          ))}
        </Grid>
      )}

      {tutors && filtered.length === 0 && (
        <Alert severity="info">No hay tutores para la materia seleccionada.</Alert>
      )}

      {tutors && filtered.length > 0 && (
        <div ref={gridRef} className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-300">
          {filtered.map((tutor) => (
            <TutorCard key={tutor.tutorId} tutor={tutor} />
          ))}
        </div>
      )}
    </div>
  )
}
