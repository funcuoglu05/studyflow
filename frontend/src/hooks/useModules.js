import { useCallback, useEffect, useState } from 'react'
import * as modulesService from '../api/modulesService'

/** Module des angemeldeten Nutzers: Laden (mit Lade-/Fehlerzustand) und Anlegen, Ändern, Löschen. */
export function useModules() {
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let active = true
    modulesService
      .listModules()
      .then((loaded) => {
        if (!active) return
        setModules(loaded)
        setError(null)
      })
      .catch((loadError) => active && setError(loadError.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [reloadCount])

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadCount((count) => count + 1)
  }, [])

  const createModule = useCallback(async (payload) => {
    const created = await modulesService.createModule(payload)
    setModules((previous) => [...previous, created])
  }, [])

  const updateModule = useCallback(async (id, payload) => {
    const updated = await modulesService.updateModule(id, payload)
    setModules((previous) => previous.map((module) => (module.id === id ? updated : module)))
  }, [])

  const deleteModule = useCallback(async (id) => {
    await modulesService.deleteModule(id)
    setModules((previous) => previous.filter((module) => module.id !== id))
  }, [])

  return { modules, loading, error, reload, createModule, updateModule, deleteModule }
}
