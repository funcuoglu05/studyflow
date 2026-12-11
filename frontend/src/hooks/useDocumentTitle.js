import { useEffect } from 'react'

/** Setzt den Seitentitel und stellt beim Verlassen der Seite den vorherigen wieder her. */
export function useDocumentTitle(title) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title
    return () => {
      document.title = previousTitle
    }
  }, [title])
}
