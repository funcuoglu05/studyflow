import PageHeader from '../layout/PageHeader'
import ModuleNotFound from './ModuleNotFound'
import TasksLoading from './TasksLoading'

/** Seite mit ?modul=<id>, solange die Modulliste lädt oder das Modul unbekannt ist (useFilterModule). */
export default function ModuleFilterFallback({ title, loading }) {
  return (
    <>
      <PageHeader title={title} />
      {loading ? <TasksLoading /> : <ModuleNotFound />}
    </>
  )
}
