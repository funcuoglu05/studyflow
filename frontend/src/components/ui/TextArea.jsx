import FormField from './FormField'

/** Mehrzeiliges Textfeld im Dialog-Stil. */
export default function TextArea({ label, required, error, ...textAreaProps }) {
  return (
    <FormField label={label} required={required} error={error}>
      {(fieldProps) => (
        <textarea
          rows={4}
          {...fieldProps}
          {...textAreaProps}
          className={`w-full resize-y rounded-xl border bg-white px-4 py-3 text-ink placeholder:text-ink-soft/80 transition focus:outline-none focus:ring-4 focus:ring-link/25 ${error ? 'border-error' : 'border-border-soft'}`}
        />
      )}
    </FormField>
  )
}
