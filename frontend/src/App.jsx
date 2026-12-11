import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import CheckInboxPage from './pages/CheckInboxPage'
import DashboardPage from './pages/DashboardPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import ResetSuccessPage from './pages/ResetSuccessPage'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'
import { PATHS } from './routes/paths'
import { AuthProvider } from './store/AuthContext'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path={PATHS.DASHBOARD} element={<DashboardPage />} />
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
