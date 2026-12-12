import { CategoryMiss } from '../models/CategoryMiss.js'
import { normalizeModuleName } from '../utils/categoryTableMatcher.js'

/** Merkt sich einen Modulnamen ohne sichere Kategorie, ohne Benutzerbezug. Fehler blockieren nichts. */
export async function recordCategoryMiss(name) {
  const key = normalizeModuleName(name)
  if (!key) return
  try {
    await CategoryMiss.updateOne(
      { name: key },
      { $inc: { count: 1 }, $set: { lastSeenAt: new Date() } },
      { upsert: true },
    )
  } catch (error) {
    console.error('Modulname ohne Kategorie konnte nicht gespeichert werden', error)
  }
}
