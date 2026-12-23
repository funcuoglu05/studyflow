import { useState } from 'react'
import PageHeader from '../components/layout/PageHeader'
import AddModuleButton from '../components/modules/AddModuleButton'
import ModuleFormDialog from '../components/modules/ModuleFormDialog'
import ModulesContent from '../components/modules/ModulesContent'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { useModules } from '../hooks/useModules'
import { getSemesterLabel } from '../utils/semester'

export default function ModulesPage() {
  const { modules, loading, error, reload, createModule, updateModule, deleteModule } = useModules()
  // null | { type: 'create' } | { type: 'edit' | 'delete', module }
  const [dialog, setDialog] = useState(null)

  const openCreate = () => setDialog({ type: 'create' })
  const openEdit = (module) => setDialog({ type: 'edit', module })
  const openDelete = (module) => setDialog({ type: 'delete', module })
  const closeDialog = () => setDialog(null)

  // Im leeren Zustand trägt die Hinweisfläche den Button; kein zweiter in der Kopfzeile.
  const isEmpty = !loading && !error && modules.length === 0

  return (
    <>
      <PageHeader
        title={
          <>
            Meine Module - <span className="whitespace-nowrap">{getSemesterLabel()}</span>
          </>
        }
        action={!isEmpty && <AddModuleButton onClick={openCreate} />}
      />
      <ModulesContent
        modules={modules}
        loading={loading}
        error={error}
        onRetry={reload}
        onAdd={openCreate}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      {dialog?.type === 'create' && <ModuleFormDialog onSubmit={createModule} onClose={closeDialog} />}
      {dialog?.type === 'edit' && (
        <ModuleFormDialog
          module={dialog.module}
          onSubmit={(payload) => updateModule(dialog.module.id, payload)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Modul löschen?"
          message={`„${dialog.module.name}“ wird dauerhaft gelöscht. Zugehörige Aufgaben werden ebenfalls entfernt.`}
          confirmLabel="Endgültig löschen"
          pendingLabel="Wird gelöscht…"
          onConfirm={() => deleteModule(dialog.module.id)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}
