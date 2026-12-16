import { useTaskForm } from '../../hooks/useTaskForm'
import Button from '../ui/Button'
import DatePicker from '../ui/DatePicker'
import Dialog from '../ui/Dialog'
import DialogActions from '../ui/DialogActions'
import FormAlert from '../ui/FormAlert'
import SelectInput from '../ui/SelectInput'
import TextArea from '../ui/TextArea'
import TextInput from '../ui/TextInput'
import NoModulesHint from './NoModulesHint'
import PastDeadlineNotice from './PastDeadlineNotice'
import PriorityPicker from './PriorityPicker'

const toModuleOptions = (modules) => modules.map(({ id, name }) => ({ value: id, label: name }))

/** "Neue Aufgabe" ohne `task` (Modul optional über `defaultModuleId` vorausgewählt), "Aufgabe bearbeiten" mit `task`. */
export default function TaskFormDialog({ task, defaultModuleId, modules, modulesLoading, onSubmit, onClose }) {
  const form = useTaskForm({ task, defaultModuleId, onSubmit, onSuccess: onClose })
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit, confirmingPastDeadline } = form
  const hasNoModules = !modulesLoading && modules.length === 0

  const fieldProps = (name) => ({ name, value: values[name], onChange: handleChange, error: fieldErrors[name] })

  return (
    <Dialog title={task ? 'Aufgabe bearbeiten' : 'Neue Aufgabe'} onClose={onClose} closeDisabled={submitting}>
      <form noValidate onSubmit={handleSubmit}>
        <div className="mt-5 space-y-4">
          {hasNoModules && <NoModulesHint />}
          <TextInput {...fieldProps('title')} variant="boxed" label="Titel" placeholder="Titel eingeben" required data-autofocus />
          <div className="grid gap-4 md:grid-cols-2">
            <SelectInput
              {...fieldProps('moduleId')}
              label="Modul"
              required
              placeholder={modulesLoading ? 'Module werden geladen…' : 'Modul wählen'}
              options={toModuleOptions(modules)}
              disabled={modulesLoading || hasNoModules}
            />
            <DatePicker {...fieldProps('deadline')} label="Abgabefrist" required />
          </div>
          <PriorityPicker value={values.priority} onChange={handleChange} error={fieldErrors.priority} />
          <TextArea
            {...fieldProps('description')}
            label="Beschreibung / Link zu OLAT"
            placeholder="Beschreibung oder OLAT-Link eingeben …"
          />
          <FormAlert message={formError} />
          {confirmingPastDeadline && <PastDeadlineNotice />}
        </div>
        <DialogActions note="* Pflichtfelder">
          <Button
            variant="outline"
            size="inline"
            onClick={confirmingPastDeadline ? form.cancelPastDeadline : onClose}
            disabled={submitting}
          >
            {confirmingPastDeadline ? 'Zurück' : 'Abbrechen'}
          </Button>
          <Button type="submit" size="inline" disabled={submitting}>
            {submitting ? 'Wird gespeichert…' : confirmingPastDeadline ? 'Trotzdem speichern' : 'Speichern'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
