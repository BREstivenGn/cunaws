import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth.tsx'
import { AppNavbar } from './components/AppNavbar.tsx'
import { ProtectedRoute } from './components/ProtectedRoute.tsx'
import { LandingPage } from './pages/LandingPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { TutorsPage } from './pages/TutorsPage.tsx'
import { RequestTutoringPage } from './pages/RequestTutoringPage.tsx'
import { MySessionsPage } from './pages/MySessionsPage.tsx'
import { RateSessionPage } from './pages/RateSessionPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'

function App() {
  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col">
        <AppNavbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/tutores" element={<TutorsPage />} />
            <Route
              path="/solicitar"
              element={
                <ProtectedRoute>
                  <RequestTutoringPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mis-sesiones"
              element={
                <ProtectedRoute>
                  <MySessionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/calificar/:sessionId"
              element={
                <ProtectedRoute>
                  <RateSessionPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <footer className="border-t border-fog-white bg-white px-300 py-300">
          <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-200">
            <span className="font-text text-ui-body-s text-muted-indigo">
              CUN Tutorias - Proyecto Integrador Cloud Computing (INGS0774)
            </span>
            <span className="font-text text-ui-body-s text-muted-indigo">
              Demo academica - AWS Serverless + React
            </span>
          </div>
        </footer>
      </div>
    </AuthProvider>
  )
}

export default App
