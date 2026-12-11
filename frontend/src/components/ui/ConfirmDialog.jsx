import { useState } from 'react'
import Button from './Button'
import Dialog from './Dialog'
import DialogActions from './DialogActions'
import FormAlert from './FormAlert'

/** Sicherheitsabfrage für destruktive Aktionen; schließt erst, wenn onConfirm erfolgreich war. */
export default function ConfirmDialog({ title, message, confirmLabel, pendingLabel, onConfirm, onClose }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)

  async function handleConfirm() {
    setPending(true)
    setError(null)
    try {
      await onConfirm()
      onClose()
    } catch (confirmError) {
      setError(confirmError.message)
      setPending(false)
    }
  }

  return (
    <Dialog title={title} description={message} onClose={onClose} closeDisabled={pending}>
      {error && (
        <div className="mt-4">
          <FormAlert message={error} />
        </div>
      )}
      <DialogActions>
        <Button variant="outline" size="inline" onClick={onClose} disabled={pending} data-autofocus>
          Abbrechen
        </Button>
        <Button variant="danger" size="inline" onClick={handleConfirm} disabled={pending}>
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
