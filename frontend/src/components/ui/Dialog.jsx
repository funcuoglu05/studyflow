import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useDialogFocus } from '../../hooks/useDialogFocus'
import IconButton from './IconButton'

const CLOSE_BUTTON_CLASSES = Object.freeze({
  form: 'bg-icon-bg/60 hover:bg-icon-bg',
  // Bestätigungsdialoge (Prototyp): rund, weiß mit Rand und lila X
  confirm: 'border border-border-soft bg-white hover:bg-icon-bg/40',
})

/**
 * Modaler Dialog mit abgedunkeltem Hintergrund; schließt über X oder Esc (außer bei closeDisabled).
 * `variant`: "form" (Standard) oder "confirm" für Sicherheitsabfragen.
 */
export default function Dialog({ title, description, onClose, closeDisabled = false, variant = 'form', children }) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef(null)
  const requestClose = () => {
    if (!closeDisabled) onClose()
  }
  const handleKeyDown = useDialogFocus(dialogRef, requestClose)

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-2 font-sans md:p-4 backdrop-blur-[2px]">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        onKeyDown={handleKeyDown}
        className="max-h-[calc(100dvh-1rem)] w-full max-w-[740px] overflow-y-auto rounded-[1.75rem] bg-white px-5 py-5 shadow-card md:max-h-[calc(100dvh-2rem)] md:px-9 md:py-6"
      >
        <header className="flex items-center justify-between gap-4 border-b border-border-soft pb-3">
          <h2 id={titleId} className="text-2xl font-bold text-ink sm:text-[1.75rem]">
            {title}
          </h2>
          <IconButton
            icon={X}
            label="Dialog schließen"
            onClick={requestClose}
            disabled={closeDisabled}
            className={CLOSE_BUTTON_CLASSES[variant]}
          />
        </header>
        {description && (
          <p id={descriptionId} className="mt-5 text-lg text-ink-soft">
            {description}
          </p>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}
