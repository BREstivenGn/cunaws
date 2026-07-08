import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui-kit/components/Button/Button.tsx'
import { TextField } from '../ui-kit/components/TextField/TextField.tsx'
import { Alert } from '../ui-kit/components/Alert/Alert.tsx'
import { Paper } from '../ui-kit/components/Paper/Paper.tsx'
import { Avatar } from '../ui-kit/components/Avatar/Avatar.tsx'
import { Badge } from '../ui-kit/components/Badge/Badge.tsx'
import { useAuth } from '../hooks/useAuth.tsx'
import { useReveal } from '../hooks/useReveal.ts'
import { TEST_USERS } from '../data/testUsers.ts'
import type { Identity } from '../lib/storage.ts'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const scope = useReveal<HTMLDivElement>()
  const [name, setName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [error, setError] = useState<string | null>(null)

  function enter(identity: Identity) {
    login(identity)
    navigate('/tutores')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !studentId.trim()) {
      setError('Completar nombre y codigo estudiantil.')
      return
    }
    enter({ name: name.trim(), studentId: studentId.trim() })
  }

  return (
    <div ref={scope} className="mx-auto grid max-w-page gap-500 px-300 py-800 md:grid-cols-2">
      <section data-reveal className="flex flex-col gap-300">
        <div className="flex flex-col gap-100">
          <h1 className="font-display text-ui-heading-xl font-bold text-midnight-navy">
            Usuarios de prueba
          </h1>
          <p className="m-0 text-ui-body-l text-muted-indigo">
            Elegir un perfil para ingresar directo con datos de demostracion ya cargados.
          </p>
        </div>

        <div className="flex flex-col gap-200">
          {TEST_USERS.map((user) => (
            <Paper key={user.studentId} className="p-0">
              <button
                onClick={() => enter({ name: user.name, studentId: user.studentId })}
                className="flex w-full cursor-pointer items-center gap-200 rounded-large p-300 text-left transition-colors duration-100 hover:bg-surface-tinted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-atlassian-blue"
              >
                <Avatar initials={user.initials} size="lg" />
                <div className="flex min-w-0 flex-col gap-025">
                  <div className="flex items-center gap-100">
                    <span className="font-display text-ui-heading-s font-bold text-midnight-navy">
                      {user.name}
                    </span>
                    <Badge variant="brand">{user.studentId}</Badge>
                  </div>
                  <span className="text-ui-body-s text-muted-indigo">{user.role}</span>
                  <span className="text-ui-body-m text-muted-indigo">{user.description}</span>
                </div>
              </button>
            </Paper>
          ))}
        </div>
      </section>

      <section data-reveal className="flex flex-col gap-300">
        <div className="flex flex-col gap-100">
          <h2 className="m-0 font-display text-ui-heading-m font-bold text-midnight-navy">
            O ingresar manualmente
          </h2>
          <p className="m-0 text-ui-body-m text-muted-indigo">
            Demo sin contrasena: solo identifica quien esta usando la plataforma.
          </p>
        </div>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-200">
          <TextField label="Nombre completo" value={name} onChange={(e) => setName(e.target.value)} />
          <TextField
            label="Codigo estudiantil"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          />
          <Button type="submit">Continuar</Button>
        </form>
      </section>
    </div>
  )
}
