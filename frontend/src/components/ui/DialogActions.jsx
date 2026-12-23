/** Fußzeile eines Dialogs: optionaler Hinweis links, Buttons rechts; `divider` zeigt eine Linie darüber. */
export default function DialogActions({ note, divider = true, children }) {
  return (
    <div
      className={`mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between ${divider ? 'border-t border-border-soft pt-5' : ''}`}
    >
      {note && <p className="text-sm text-ink-muted">{note}</p>}
      <div className="flex justify-end gap-3 sm:ml-auto">{children}</div>
    </div>
  )
}
