import { Navigate, Outlet } from 'react-router-dom'
import LoadingScreen from '../components/ui/LoadingScreen'
import { useAuth } from '../hooks/useAuth'
import { PATHS } from './paths'

export default function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  return user ? <Navigate to={PATHS.DASHBOARD} replace /> : <Outlet />
}
