import { CategoryMiss } from '../models/CategoryMiss.js'
import { Module } from '../models/Module.js'
import { normalizeModuleName } from '../utils/categoryTableMatcher.js'
import { classifyModuleWithAi } from './aiClassificationService.js'
import { ICON_DECISION_VERSION } from './iconDecisionService.js'

const FIELDS = { name: 1, code: 1, subjectCategory: 1, icon: 1, iconVersion: 1 }

/**
 * Berechnet Module neu, deren Icon aus einer älteren Version stammt oder deren Name in
 * categoryMisses vorgemerkt ist. Erledigte Vormerkungen werden gelöscht; scheitert die KI bei
 * einem Namen, bleiben Modul und Vormerkung unverändert und kommen beim nächsten Lauf dran.
 */
export async function reclassifyOutdatedModules() {
  const pending = new Set((await CategoryMiss.find().lean()).map(({ name }) => name))
  const failed = new Set()
  let updated = 0
  for await (const module of Module.find({}, FIELDS)) {
    const key = normalizeModuleName(module.name)
    if (module.iconVersion === ICON_DECISION_VERSION && !pending.has(key)) continue
    const { subjectCategory, icon, iconVersion, aiFailed } = await classifyModuleWithAi(module)
    if (aiFailed) {
      failed.add(key)
      continue
    }
    await Module.updateOne({ _id: module._id }, { $set: { subjectCategory, icon, iconVersion } })
    if (icon !== module.icon) updated++
  }
  const resolved = [...pending].filter((name) => !failed.has(name))
  await CategoryMiss.deleteMany({ name: { $in: resolved } })
  return { resolved: resolved.length, failed: failed.size, updated }
}
