import { CategoryMiss } from '../models/CategoryMiss.js'
import { Module } from '../models/Module.js'
import { normalizeModuleName } from '../utils/categoryTableMatcher.js'
import { classifyModuleWithAi } from './aiClassificationService.js'

/**
 * Berechnet Module mit vorgemerktem Namen (categoryMisses) per KI nach. Erledigte Vormerkungen
 * werden gelöscht; scheitert die KI bei einem Namen, bleiben Modul und Vormerkung unverändert.
 */
export async function reclassifyMissedModules() {
  const pending = new Set((await CategoryMiss.find().lean()).map(({ name }) => name))
  const failed = new Set()
  let updated = 0
  for await (const module of Module.find({}, { name: 1, code: 1, subjectCategory: 1, icon: 1 })) {
    const key = normalizeModuleName(module.name)
    if (!pending.has(key)) continue
    const { subjectCategory, icon, aiFailed } = await classifyModuleWithAi(module)
    if (aiFailed) {
      failed.add(key)
      continue
    }
    if (subjectCategory === module.subjectCategory && icon === module.icon) continue
    await Module.updateOne({ _id: module._id }, { $set: { subjectCategory, icon } })
    updated++
  }
  const resolved = [...pending].filter((name) => !failed.has(name))
  await CategoryMiss.deleteMany({ name: { $in: resolved } })
  return { resolved: resolved.length, failed: failed.size, updated }
}
