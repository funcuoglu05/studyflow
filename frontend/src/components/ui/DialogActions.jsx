/** Fußzeile eines Dialogs: optionaler Hinweis links, Buttons rechts. */
export default function DialogActions({ note, children }) {
  return (
    <div className="mt-6 flex flex-col-reverse gap-4 border-t border-border-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-ink-muted">{note}</p>
      <div className="flex justify-end gap-3">{children}</div>
    </div>
  )
}
