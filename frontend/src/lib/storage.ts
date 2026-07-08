export type Identity = {
  name: string
  studentId: string
}

const KEY = 'cun-tutoring:identity'

export function getIdentity(): Identity | null {
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Identity
  } catch {
    return null
  }
}

export function setIdentity(identity: Identity): void {
  localStorage.setItem(KEY, JSON.stringify(identity))
}

export function clearIdentity(): void {
  localStorage.removeItem(KEY)
}
