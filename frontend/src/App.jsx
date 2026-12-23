import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import CheckInboxPage from './pages/CheckInboxPage'
import ComingSoonPage from './pages/ComingSoonPage'
import DashboardPage from './pages/DashboardPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import KanbanPage from './pages/KanbanPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import ModulesPage from './pages/ModulesPage'
import NotificationsPage from './pages/NotificationsPage'
import RegisterPage from './pages/RegisterPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import ResetSuccessPage from './pages/ResetSuccessPage'
import TasksPage from './pages/TasksPage'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'
import { NAV_ITEMS } from './routes/navigation'
import { PATHS } from './routes/paths'
import { AuthProvider } from './store/AuthContext'

const COMING_SOON_ITEMS = NAV_ITEMS.filter((item) => item.comingSoon)

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path={PATHS.DASHBOARD} element={<DashboardPage />} />
              <Route path={PATHS.TASKS} element={<TasksPage />} />
              <Route path={PATHS.MODULES} element={<ModulesPage />} />
              <Route path={PATHS.KANBAN} element={<KanbanPage />} />
              {/* Ohne Eintrag in der Navigation; erreichbar über "Statistik ansehen" im Dashboard. */}
              <Route path={PATHS.STATISTICS} element={<ComingSoonPage title="Statistik" />} />
              {/* Über die Glocke in der Kopfleiste */}
              <Route path={PATHS.NOTIFICATIONS} element={<NotificationsPage />} />
              {COMING_SOON_ITEMS.map(({ label, to }) => (
                <Route key={to} path={to} element={<ComingSoonPage title={label} />} />
              ))}
            </Route>
          </Route>
          {/* Angemeldete Personen leitet GuestRoute zum Dashboard weiter. */}
          <Route element={<GuestRoute />}>
            <Route path={PATHS.HOME} element={<LandingPage />} />
            <Route path={PATHS.LOGIN} element={<LoginPage />} />
            <Route path={PATHS.REGISTER} element={<RegisterPage />} />
            <Route path={PATHS.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
            <Route path={PATHS.FORGOT_PASSWORD_SENT} element={<CheckInboxPage />} />
          </Route>
          {/* Auch angemeldet erreichbar: Der Link aus der Mail soll immer funktionieren. */}
          <Route path={PATHS.RESET_PASSWORD} element={<ResetPasswordPage />} />
          <Route path={PATHS.RESET_PASSWORD_SUCCESS} element={<ResetSuccessPage />} />
          <Route path="*" element={<Navigate to={PATHS.HOME} replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
