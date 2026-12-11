import { useForm } from './useForm'
import { toModuleFormValues, toModulePayload, validateModule } from '../utils/moduleForm'

/** Formular für "Modul hinzufügen" (ohne module) und "Modul bearbeiten" (vorausgefüllt). */
export function useModuleForm({ module, onSubmit, onSuccess }) {
  return useForm({
    initialValues: toModuleFormValues(module),
    validate: validateModule,
    submit: (values) => onSubmit(toModulePayload(values)),
    onSuccess,
  })
}
