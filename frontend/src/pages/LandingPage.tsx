import { Link } from 'react-router-dom'
import { Button } from '../ui-kit/components/Button/Button.tsx'
import { Grid } from '../ui-kit/components/Grid/Grid.tsx'
import { Card } from '../ui-kit/components/Card/Card.tsx'
import { Badge } from '../ui-kit/components/Badge/Badge.tsx'
import { useReveal } from '../hooks/useReveal.ts'

const features = [
  {
    title: 'Matching automatico',
    body: 'El sistema asigna el tutor mejor calificado y disponible en la materia, en segundos y sin intermediarios.',
  },
  {
    title: 'Reputacion real',
    body: 'Cada sesion termina con una calificacion. Los tutores construyen historial verificable dentro de la universidad.',
  },
  {
    title: 'Pago por sesion',
    body: 'El pago queda retenido hasta que la sesion se completa: proteccion para el estudiante y para el tutor.',
  },
]

const steps = [
  { number: '1', title: 'Solicitar tutoria', body: 'Elegir la materia e indicar que se necesita reforzar.' },
  { number: '2', title: 'Matching automatico', body: 'Se asigna al mejor par academico disponible segun rating.' },
  { number: '3', title: 'Tomar la sesion', body: 'Se coordina horario y se encuentran, presencial o virtual.' },
  { number: '4', title: 'Calificar', body: 'La calificacion alimenta la reputacion del tutor y mejora el matching.' },
]

export function LandingPage() {
  const scope = useReveal<HTMLDivElement>()

  return (
    <div ref={scope}>
      {/* Hero — bloque de marca */}
      <section className="relative overflow-hidden bg-midnight-navy px-500 py-1000 text-white">
        <svg
          className="absolute top-0 -right-10 h-full w-[220px] opacity-90"
          viewBox="0 0 220 400"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <polygon points="220,0 220,180 120,60" fill="#bf63f3" />
          <polygon points="220,180 220,300 90,220" fill="#fca700" />
          <polygon points="220,300 220,400 140,400 160,300" fill="#1868db" />
        </svg>
        <div className="relative z-10 mx-auto flex max-w-page flex-col gap-400">
          <div className="flex flex-col gap-300">
            <span data-reveal className="inline-block w-fit">
              <Badge variant="brand">Bienestar Universitario - CUN</Badge>
            </span>
            <h1
              data-reveal
              className="max-w-[640px] font-display text-heading-lg font-medium tracking-display"
            >
              Tutorias entre pares, al instante
            </h1>
            <p data-reveal className="max-w-[480px] text-body text-white">
              Se solicita una tutoria, se asigna el mejor par disponible en la materia y se califica la
              sesion al finalizar. Asi de simple.
            </p>
          </div>
          <div data-reveal className="flex flex-wrap gap-200">
            <Link to="/login">
              <Button className="bg-taxicab-yellow text-midnight-navy">Probar la demo</Button>
            </Link>
            <Link to="/tutores">
              <Button className="border border-white bg-transparent text-white">Ver tutores</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features — componentes de producto sobre fondo claro */}
      <section className="mx-auto max-w-page px-300 py-800">
        <div data-reveal className="mb-400 flex flex-col items-center gap-200 text-center">
          <h2 className="m-0 font-display text-heading font-medium text-midnight-navy">
            Hecho para estudiantes de CUN
          </h2>
          <svg
            className="block h-3 w-[140px]"
            viewBox="0 0 140 12"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M2 8 C 30 2, 60 12, 90 6 S 130 2, 138 6"
              stroke="#fca700"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <p className="m-0 max-w-[600px] text-body text-muted-indigo">
            Pensado para bajar la desercion en materias troncales con ayuda de quienes ya las aprobaron.
          </p>
        </div>
        <div data-reveal>
          <Grid cols={3} gap="300" autoFit>
            {features.map((feature) => (
              <Card key={feature.title} title={feature.title}>
                {feature.body}
              </Card>
            ))}
          </Grid>
        </div>
      </section>

      {/* Como funciona — banda oscura de marca */}
      <section className="bg-midnight-navy px-500 py-800 text-white">
        <div className="mx-auto max-w-page">
          <h2 data-reveal className="mb-400 font-display text-heading font-medium">
            Como funciona
          </h2>
          <div data-reveal>
            <Grid cols={4} gap="400" autoFit>
              {steps.map((step) => (
                <div key={step.number} className="flex flex-col gap-300">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-atlassian-blue font-display text-ui-heading-s font-bold">
                    {step.number}
                  </span>
                  <div className="flex flex-col gap-100">
                    <h3 className="m-0 font-display text-ui-heading-s font-bold">{step.title}</h3>
                    <p className="m-0 text-ui-body-m text-ash-gray">{step.body}</p>
                  </div>
                </div>
              ))}
            </Grid>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="mx-auto flex max-w-page flex-col items-center gap-400 px-300 py-800 text-center">
        <div className="flex flex-col items-center gap-200">
          <h2 data-reveal className="m-0 font-display text-heading font-medium text-midnight-navy">
            Comenzar hoy
          </h2>
          <p data-reveal className="m-0 max-w-[480px] text-body text-muted-indigo">
            Ingresar con un usuario de prueba y recorrer el flujo completo: solicitar, matchear y calificar.
          </p>
        </div>
        <div data-reveal>
          <Link to="/login">
            <Button>Ingresar a la demo</Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
