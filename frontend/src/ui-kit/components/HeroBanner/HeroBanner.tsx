import { Button } from '../Button/Button.tsx'

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-midnight-navy px-500 py-800 text-white">
      <svg
        className="absolute top-0 -right-10 h-full w-[220px] opacity-90"
        viewBox="0 0 220 400"
        xmlns="http://www.w3.org/2000/svg"
      >
        <polygon points="220,0 220,180 120,60" fill="#bf63f3" />
        <polygon points="220,180 220,300 90,220" fill="#fca700" />
        <polygon points="220,300 220,400 140,400 160,300" fill="#1868db" />
      </svg>
      <div className="relative z-10 mx-auto max-w-page">
        <h1 className="mb-200 max-w-[640px] font-display text-heading-lg font-medium tracking-display">
          Coordina el trabajo de todo tu equipo
        </h1>
        <p className="mb-400 max-w-[480px] text-body text-white">
          Un solo lugar pa planificar, rastrear y lanzar proyectos, sin importar el tamaño del equipo.
        </p>
        <Button className="bg-taxicab-yellow text-midnight-navy">Empezar gratis</Button>
      </div>
    </section>
  )
}
