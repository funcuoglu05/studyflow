import { BookOpen } from 'lucide-react'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import FormAlert from '../ui/FormAlert'
import AddModuleButton from './AddModuleButton'
import ModuleGrid from './ModuleGrid'

/** Je nach Zustand: Laden, Fehler mit "Erneut versuchen", leerer Zustand oder Raster. */
export default function ModulesContent({ modules, loading, error, onRetry, onAdd, onEdit, onDelete }) {
  if (loading) {
    return (
      <p role="status" className="mt-10 text-center text-lg text-ink-muted">
        Module werden geladen…
      </p>
    )
  }

  if (error) {
    return (
      <div className="mx-auto mt-10 max-w-md space-y-4 text-center">
        <FormAlert message={error} />
        <Button variant="outline" size="inline" onClick={onRetry}>
          Erneut versuchen
        </Button>
      </div>
    )
  }

  if (modules.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Noch keine Module"
        text="Lege dein erstes Modul an, um deine Aufgaben und Termine danach zu ordnen."
        action={<AddModuleButton onClick={onAdd} />}
      />
    )
  }

  return <ModuleGrid modules={modules} onEdit={onEdit} onDelete={onDelete} />
}
