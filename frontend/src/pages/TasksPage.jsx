import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader'
import ModuleNotFound from '../components/tasks/ModuleNotFound'
import TaskOverview, { TASKS_HEADING } from '../components/tasks/TaskOverview'
import TasksLoading from '../components/tasks/TasksLoading'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useModules } from '../hooks/useModules'
import { TASKS_MODULE_PARAM } from '../routes/paths'

export const TASKS_TITLE = 'Aufgaben – StudyFlow'

/** Alle Aufgaben oder mit ?modul=<id> nur die Aufgaben eines eigenen Moduls. */
export default function TasksPage() {
  useDocumentTitle(TASKS_TITLE)
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleId = searchParams.get(TASKS_MODULE_PARAM)
  const { modules, loading: modulesLoading, error: modulesError } = useModules()

  const filterModule = moduleId ? (modules.find((module) => module.id === moduleId) ?? null) : null
  // Nur sicher, wenn die Modulliste geladen ist; sonst meldet der Server das unbekannte Modul.
  const moduleNotFound = Boolean(moduleId) && !modulesLoading && !modulesError && !filterModule

  // Modulansicht erst mit geladener Modulliste: sonst blitzt bei unbekanntem Modul der Ladefehler auf.
  if (moduleId && (modulesLoading || moduleNotFound)) {
    return (
      <>
        <PageHeader title={TASKS_HEADING} />
        {modulesLoading ? <TasksLoading /> : <ModuleNotFound />}
      </>
    )
  }

  // Jede Auswahl ist ein eigener Verlaufseintrag: Die Zurück-Taste stellt den vorigen Filter wieder her.
  const selectModule = (id) => setSearchParams(id ? { [TASKS_MODULE_PARAM]: id } : {})

  return (
    <TaskOverview
      moduleId={moduleId}
      filterModule={filterModule}
      modules={modules}
      modulesLoading={modulesLoading}
      onModuleChange={selectModule}
    />
  )
}
