import TaskFormDialog from '../tasks/TaskFormDialog'
import DeleteTaskDialog from '../tasks/DeleteTaskDialog'

/** Dialoge des Dashboards: `dialog` ist null | { type: 'create' } | { type: 'edit' | 'delete', task }. */
export default function DashboardDialogs({ dialog, modules, onCreate, onUpdate, onDelete, onClose }) {
  if (dialog?.type === 'create') {
    return <TaskFormDialog modules={modules} onSubmit={onCreate} onClose={onClose} />
  }
  if (dialog?.type === 'edit') {
    return (
      <TaskFormDialog
        task={dialog.task}
        modules={modules}
        onSubmit={(payload) => onUpdate(dialog.task.id, payload)}
        onClose={onClose}
      />
    )
  }
  if (dialog?.type === 'delete') {
    return <DeleteTaskDialog task={dialog.task} onConfirm={() => onDelete(dialog.task)} onClose={onClose} />
  }
  return null
}
