import { useState } from 'react'
import { useForm } from './useForm'
import { needsPastDeadlineConfirm, toTaskFormValues, toTaskPayload, validateTask } from '../utils/taskForm'

/**
 * Formular für "Neue Aufgabe" (ohne task) und "Aufgabe bearbeiten" (vorausgefüllt).
 * Liegt die Frist in der Vergangenheit, fragt das erste Absenden erst nach (confirmingPastDeadline).
 */
export function useTaskForm({ task, onSubmit, onSuccess }) {
  const form = useForm({
    initialValues: toTaskFormValues(task),
    validate: validateTask,
    submit: (values) => onSubmit(toTaskPayload(values)),
    onSuccess,
  })
  const [confirmingPastDeadline, setConfirmingPastDeadline] = useState(false)

  function handleChange(event) {
    setConfirmingPastDeadline(false)
    form.handleChange(event)
  }

  function handleSubmit(event) {
    if (!confirmingPastDeadline && needsPastDeadlineConfirm(form.values, task)) {
      event.preventDefault()
      setConfirmingPastDeadline(true)
      return
    }
    form.handleSubmit(event)
  }

  return {
    ...form,
    handleChange,
    handleSubmit,
    confirmingPastDeadline,
    cancelPastDeadline: () => setConfirmingPastDeadline(false),
  }
}
