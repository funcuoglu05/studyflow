import { useSearchParams } from 'react-router-dom'
import KanbanOverview, { KANBAN_HEADING } from '../components/kanban/KanbanOverview'
import ModuleFilterFallback from '../components/tasks/ModuleFilterFallback'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFilterModule } from '../hooks/useFilterModule'
import { TASKS_MODULE_PARAM } from '../routes/paths'

export const KANBAN_TITLE = 'Kanban-Board – StudyFlow'

/** Kanban-Board (FA-07, US-08); mit ?modul=<id> wie auf der Aufgabenseite nur die Karten eines Moduls. */
export default function KanbanPage() {
  useDocumentTitle(KANBAN_TITLE)
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleId = searchParams.get(TASKS_MODULE_PARAM)
  const { modules, modulesLoading, filterModule, waitingForModule } = useFilterModule(moduleId)

  if (waitingForModule) return <ModuleFilterFallback title={KANBAN_HEADING} loading={modulesLoading} />

  // Jede Auswahl ist ein eigener Verlaufseintrag: Die Zurück-Taste stellt den vorigen Filter wieder her.
  const selectModule = (id) => setSearchParams(id ? { [TASKS_MODULE_PARAM]: id } : {})

  return (
    <KanbanOverview
      moduleId={moduleId}
      filterModule={filterModule}
      modules={modules}
      modulesLoading={modulesLoading}
      onModuleChange={selectModule}
    />
  )
}
