export type Tutor = {
  tutorId: string
  name: string
  subjects: string[]
  rating: number
  avatarUrl?: string
  available: boolean
}

export type SessionStatus = 'pending' | 'matched' | 'completed'

export type TutoringSession = {
  sessionId: string
  studentId: string
  tutorId: string
  tutorName: string
  subject: string
  status: SessionStatus
  studentRating?: number
  createdAt: string
}

export type CreateTutoringRequestBody = {
  studentId: string
  studentName: string
  subject: string
  notes?: string
}

export type CreateTutoringRequestResponse = {
  requestId: string
  status: 'matched' | 'pending'
  sessionId?: string
  tutorId?: string
  tutorName?: string
}

export type CompleteSessionBody = {
  studentRating: number
  comment?: string
}
