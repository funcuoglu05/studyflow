import ConfirmDialog from '../ui/ConfirmDialog'

/** Sicherheitsabfrage vor dem Löschen einer Aufgabe (Dashboard und Aufgabenübersicht). */
export default function DeleteTaskDialog({ task, onConfirm, onClose }) {
  return (
    <ConfirmDialog
      title="Aufgabe löschen?"
      message={`„${task.title}“ wird aus allen Aufgabenansichten gelöscht.`}
      confirmLabel="Endgültig löschen"
      pendingLabel="Wird gelöscht…"
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
