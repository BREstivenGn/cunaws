import { Avatar } from '../ui-kit/components/Avatar/Avatar.tsx'
import { Chip } from '../ui-kit/components/Chip/Chip.tsx'
import { Badge } from '../ui-kit/components/Badge/Badge.tsx'
import { Rating } from '../ui-kit/components/Rating/Rating.tsx'
import type { Tutor } from '../types/api.ts'

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

// Tarjeta plana con borde (superficie default, no raised — foundations/elevation:
// el Card generico va sin sombra). Jerarquia: identidad -> reputacion -> materias.
export function TutorCard({ tutor }: { tutor: Tutor }) {
  return (
    <article className="flex flex-col gap-200 rounded-large border border-fog-white bg-white p-300">
      <header className="flex items-start justify-between gap-150">
        <div className="flex items-center gap-150">
          <Avatar initials={initialsOf(tutor.name)} size="lg" />
          <div className="flex flex-col gap-025">
            <h3 className="m-0 font-display text-ui-heading-s font-bold text-midnight-navy">
              {tutor.name}
            </h3>
            <div className="flex items-center gap-100">
              <Rating value={Math.round(tutor.rating)} readOnly />
              <span className="text-ui-body-s font-medium text-muted-indigo">
                {tutor.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
        <Badge variant={tutor.available ? 'brand' : 'neutral'}>
          {tutor.available ? 'Disponible' : 'Ocupado'}
        </Badge>
      </header>

      <footer className="flex flex-wrap gap-050">
        {tutor.subjects.map((subject) => (
          <Chip key={subject} label={subject} />
        ))}
      </footer>
    </article>
  )
}
