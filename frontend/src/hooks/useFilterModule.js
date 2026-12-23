import { useModules } from './useModules'

/**
 * Module für Filter und Dialoge sowie das Modul aus ?modul=<id> (`moduleId`).
 * `moduleNotFound` ist erst mit geladener Modulliste sicher; sonst meldet der Server das unbekannte Modul.
 */
export function useFilterModule(moduleId) {
  const { modules, loading, error } = useModules()
  const filterModule = moduleId ? (modules.find((module) => module.id === moduleId) ?? null) : null
  const moduleNotFound = Boolean(moduleId) && !loading && !error && !filterModule
  // Modulansicht erst mit geladener Modulliste: sonst blitzt bei unbekanntem Modul der Ladefehler auf.
  const waitingForModule = Boolean(moduleId) && (loading || moduleNotFound)

  return { modules, modulesLoading: loading, filterModule, moduleNotFound, waitingForModule }
}
