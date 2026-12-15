import { useCallback } from 'react'
import * as modulesService from '../api/modulesService'
import { replaceById, useLoadedList } from './useLoadedList'

/** Module des angemeldeten Nutzers: Laden (mit Lade-/Fehlerzustand) und Anlegen, Ändern, Löschen. */
export function useModules() {
  const { items: modules, setItems: setModules, loading, error, reload } = useLoadedList(modulesService.listModules)

  const createModule = useCallback(async (payload) => {
    const created = await modulesService.createModule(payload)
    setModules((previous) => [...previous, created])
  }, [setModules])

  const updateModule = useCallback(async (id, payload) => {
    const updated = await modulesService.updateModule(id, payload)
    setModules((previous) => replaceById(previous, updated))
  }, [setModules])

  const deleteModule = useCallback(async (id) => {
    await modulesService.deleteModule(id)
    setModules((previous) => previous.filter((module) => module.id !== id))
  }, [setModules])

  return { modules, loading, error, reload, createModule, updateModule, deleteModule }
}
