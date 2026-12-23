import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader'
import ModuleNotFound from '../components/tasks/ModuleNotFound'
import TaskOverview, { TASKS_HEADING } from '../components/tasks/TaskOverview'
import TasksLoading from '../components/tasks/TasksLoading'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useModules } from '../hooks/useModules'
import { TASKS_MODULE_PARAM, TASKS_VIEW_PARAM } from '../routes/paths'
import { getTaskView } from '../utils/taskViews'

export const TASKS_TITLE = 'Aufgaben – StudyFlow'

/**
 * Alle Aufgaben, mit ?modul=<id> nur die eines eigenen Moduls, mit ?ansicht=<wert> nur überfällige,
 * anstehende oder offene. Beide Parameter lassen sich kombinieren; ein unbekannter Wert für ansicht zeigt alle.
 */
export default function TasksPage() {
  useDocumentTitle(TASKS_TITLE)
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleId = searchParams.get(TASKS_MODULE_PARAM)
  const view = getTaskView(searchParams.get(TASKS_VIEW_PARAM))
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

  // Jede Änderung ist ein eigener Verlaufseintrag: Die Zurück-Taste stellt den vorigen Filter wieder her.
  // Der jeweils andere Parameter bleibt erhalten (Modul und Ansicht lassen sich kombinieren).
  const setParam = (name, value) =>
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)
      if (value) next.set(name, value)
      else next.delete(name)
      return next
    })
  const selectModule = (id) => setParam(TASKS_MODULE_PARAM, id)
  const selectView = (value) => setParam(TASKS_VIEW_PARAM, value)

  return (
    <TaskOverview
      moduleId={moduleId}
      filterModule={filterModule}
      modules={modules}
      modulesLoading={modulesLoading}
      onModuleChange={selectModule}
      view={view}
      onViewChange={selectView}
    />
  )
}
