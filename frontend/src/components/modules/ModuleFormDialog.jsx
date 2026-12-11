import { useModuleForm } from '../../hooks/useModuleForm'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import DialogActions from '../ui/DialogActions'
import FormAlert from '../ui/FormAlert'
import TextInput from '../ui/TextInput'

/** "Modul hinzufügen" ohne `module`, "Modul bearbeiten" mit `module` (vorausgefüllt). */
export default function ModuleFormDialog({ module, onSubmit, onClose }) {
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit } = useModuleForm({
    module,
    onSubmit,
    onSuccess: onClose,
  })

  const fieldProps = (name) => ({
    name,
    variant: 'boxed',
    value: values[name],
    onChange: handleChange,
    error: fieldErrors[name],
  })

  return (
    <Dialog title={module ? 'Modul bearbeiten' : 'Modul hinzufügen'} onClose={onClose} closeDisabled={submitting}>
      <form noValidate onSubmit={handleSubmit}>
        <div className="mt-5 space-y-4">
          <TextInput
            {...fieldProps('name')}
            label="Modulname"
            placeholder="Modulname eingeben"
            required
            data-autofocus
          />
          <div className="grid gap-4 md:grid-cols-2">
            <TextInput {...fieldProps('code')} label="Modulkürzel" placeholder="z. B. MAT-101" />
            <TextInput {...fieldProps('credits')} label="Leistungspunkte (LP)" placeholder="z. B. 5" inputMode="decimal" />
          </div>
          <TextInput {...fieldProps('lecturer')} label="Dozent/in" placeholder="Name der Lehrperson eingeben" />
          <FormAlert message={formError} />
        </div>
        <DialogActions note="* Pflichtfeld">
          <Button variant="outline" size="inline" onClick={onClose} disabled={submitting}>
            Abbrechen
          </Button>
          <Button type="submit" size="inline" disabled={submitting}>
            {submitting ? 'Wird gespeichert…' : 'Speichern'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
