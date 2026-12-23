import { ListChecks } from 'lucide-react'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import FormAlert from '../ui/FormAlert'
import AddTaskButton from './AddTaskButton'
import TaskList from './TaskList'
import TasksLoading from './TasksLoading'

const DEFAULT_EMPTY_TEXT = 'Lege deine erste Aufgabe an und behalte deine Abgabefristen im Blick.'
const EMPTY_VIEW_TEXT = 'Mit „Status: alle“ siehst du wieder alle Aufgaben.'

/**
 * Je nach Zustand: Laden, Fehler mit "Erneut versuchen", leerer Zustand oder Liste.
 * `emptyView`: Es gibt Aufgaben, aber keine passt zur Ansicht (z. B. "Keine überfälligen Aufgaben").
 */
export default function TasksContent({ tasks, loading, error, onRetry, onAdd, emptyText = DEFAULT_EMPTY_TEXT, emptyView, ...listHandlers }) {
  if (loading) return <TasksLoading />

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

  if (tasks.length === 0 && emptyView) {
    return <EmptyState icon={ListChecks} title={emptyView.emptyTitle} text={EMPTY_VIEW_TEXT} />
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title="Noch keine Aufgaben"
        text={emptyText}
        action={<AddTaskButton onClick={onAdd} />}
      />
    )
  }

  return <TaskList tasks={tasks} {...listHandlers} />
}
