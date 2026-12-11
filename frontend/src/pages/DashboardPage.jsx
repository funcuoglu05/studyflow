import { useAuth } from '../hooks/useAuth'
import Button from '../components/ui/Button'

export default function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-linear-to-br from-bg-from to-bg-to px-4 font-sans">
      <h1 className="text-center text-4xl font-extrabold text-ink">Willkommen, {user.name}</h1>
      <div className="w-full max-w-xs">
        <Button onClick={logout}>Abmelden</Button>
      </div>
    </main>
  )
}
