import { useCallback, useEffect, useState } from 'react'

/**
 * Lädt eine Liste über `load` (stabile Funktion, z. B. aus einem Service) mit Lade- und Fehlerzustand.
 * `setItems` erlaubt Änderungen nach Anlegen, Ändern oder Löschen ohne neues Laden.
 */
export function useLoadedList(load) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)
  const [loadedWith, setLoadedWith] = useState(() => load)

  // Neue Quelle (z. B. anderer Filter): sofort Ladezustand statt kurz der alten Liste.
  if (loadedWith !== load) {
    setLoadedWith(() => load)
    setItems([])
    setLoading(true)
    setError(null)
  }

  useEffect(() => {
    let active = true
    load()
      .then((loaded) => {
        if (!active) return
        setItems(loaded)
        setError(null)
      })
      .catch((loadError) => active && setError(loadError.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [load, reloadCount])

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadCount((count) => count + 1)
  }, [])

  return { items, setItems, loading, error, reload }
}

/** Ersetzt das Element mit derselben id durch `updated`. */
export const replaceById = (items, updated) => items.map((item) => (item.id === updated.id ? updated : item))
