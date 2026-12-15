import { ListChecks } from 'lucide-react'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import FormAlert from '../ui/FormAlert'
import AddTaskButton from './AddTaskButton'
import TaskList from './TaskList'

/** Je nach Zustand: Laden, Fehler mit "Erneut versuchen", leerer Zustand oder Liste. */
export default function TasksContent({ tasks, loading, error, onRetry, onAdd, ...listHandlers }) {
  if (loading) {
    return (
      <p role="status" className="mt-10 text-center text-lg text-ink-muted">
        Aufgaben werden geladen…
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

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title="Noch keine Aufgaben"
        text="Lege deine erste Aufgabe an und behalte deine Abgabefristen im Blick."
        action={<AddTaskButton onClick={onAdd} />}
      />
    )
  }

  return <TaskList tasks={tasks} {...listHandlers} />
}
