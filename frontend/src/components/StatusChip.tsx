import { Badge } from '../ui-kit/components/Badge/Badge.tsx'
import type { SessionStatus } from '../types/api.ts'

const labels: Record<SessionStatus, string> = {
  pending: 'Pendiente',
  matched: 'Emparejado',
  completed: 'Completado',
}

const variants: Record<SessionStatus, 'neutral' | 'brand'> = {
  pending: 'neutral',
  matched: 'brand',
  completed: 'brand',
}

export function StatusChip({ status }: { status: SessionStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>
}
