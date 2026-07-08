import type { Identity } from '../lib/storage.ts'

// Usuarios de prueba para el laboratorio: coinciden con las sesiones demo
// sembradas por app/services-web/tutoring-api-lambda/seed (est-001/est-002).
export type TestUser = Identity & {
  role: string
  description: string
  initials: string
}

export const TEST_USERS: TestUser[] = [
  {
    studentId: 'est-001',
    name: 'Ana Maria Torres',
    role: 'Estudiante - Ing. de Sistemas',
    description: '1 sesion completada y 1 activa lista para calificar',
    initials: 'AT',
  },
  {
    studentId: 'est-002',
    name: 'Carlos Mendoza',
    role: 'Estudiante - Adm. de Empresas',
    description: '1 sesion activa y 1 completada con calificacion',
    initials: 'CM',
  },
  {
    studentId: 'est-003',
    name: 'Diana Quintero',
    role: 'Estudiante - Contaduria',
    description: 'Sin sesiones: ideal para demostrar el flujo completo',
    initials: 'DQ',
  },
]
