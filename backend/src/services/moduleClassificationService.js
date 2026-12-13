import { NEUTRAL_MODULE_ICON } from '../constants.js'
import categoryOverrides from '../data/categoryOverrides.json' with { type: 'json' }
import moduleIconTable from '../data/moduleIconTable.json' with { type: 'json' }
import taxonomy from '../data/openalexTaxonomy.json' with { type: 'json' }
import subjectIcons from '../data/subjectIcons.json' with { type: 'json' }
import { matchTableEntry, matchTablePartEntry, normalizeModuleName } from '../utils/categoryTableMatcher.js'
import { isGenericModuleName } from '../utils/genericModuleName.js'
import { createIconResolver } from '../utils/subjectHierarchy.js'
import { matchSubjectCategoryDetailed, matchSubjectCategoryByTypo } from '../utils/subjectWordMatcher.js'

/** Woher die Kategorie stammt (AI: aiClassificationService, alle anderen: classifyModule). */
export const CLASSIFICATION_SOURCES = Object.freeze({
  OVERRIDE: 'override',
  WORD_LIST: 'wordList',
  WORD_LIST_WEAK: 'wordListWeak',
  TABLE: 'table',
  AI: 'ai',
  TABLE_PART: 'tablePart',
  WORD_LIST_TYPO: 'wordListTypo',
  GENERIC_NAME: 'genericName',
  NONE: 'none',
})

// Unsichere Quellen ohne KI: Der Name gehört in categoryMisses, damit icons:update ihn nachberechnet.
const UNCERTAIN_SOURCES = new Set([
  CLASSIFICATION_SOURCES.WORD_LIST_WEAK,
  CLASSIFICATION_SOURCES.TABLE_PART,
  CLASSIFICATION_SOURCES.WORD_LIST_TYPO,
  CLASSIFICATION_SOURCES.NONE,
])

/** Icon einer Subfield- oder Field-ID über die Vererbung, null für unbekannte IDs. */
export const iconForCategory = createIconResolver(taxonomy, subjectIcons)

// Topic-Einträge werden über ihr Subfield abgebildet, reine Field-Einträge über das Field.
const categoryOf = (entry) => entry.subfieldId ?? entry.fieldId

const classified = (subjectCategory, source) => ({
  subjectCategory,
  icon: iconForCategory(subjectCategory) ?? NEUTRAL_MODULE_ICON,
  source,
})

const neutral = (source) => ({ subjectCategory: null, icon: NEUTRAL_MODULE_ICON, source })

const overrideFor = (name, overrides) => {
  const key = normalizeModuleName(name)
  return key && Object.hasOwn(overrides, key) ? overrides[key] : null
}

/**
 * Kategorie und Icon eines Moduls ohne KI-Anfrage; Rückfallebene für aiClassificationService:
 * 0. Override (categoryOverrides.json) – hat immer Vorrang
 * 1. Treffer der Wortliste an Wortgrenze oder nachvollziehbarer Kompositagrenze
 *    (Namen ohne Fachbezug wie "Seminar" sind danach sofort neutral)
 * 2. exakter Tabellen-Eintrag
 * 3. schwache Wortlisten-Treffer
 * 4. Tabellen-Eintrag, der im Namen enthalten ist
 * 5. Wortliste mit Tippfehler-Toleranz (Wörter ab 6 Zeichen)
 * 6. keine Kategorie, neutrales Studien-Icon
 * `entries` und `overrides` sind nur für Tests austauschbar.
 */
export function classifyModule(
  { name, code } = {},
  { entries = moduleIconTable.entries, overrides = categoryOverrides } = {},
) {
  const override = overrideFor(name, overrides)
  if (override) return classified(override, CLASSIFICATION_SOURCES.OVERRIDE)

  const match = matchSubjectCategoryDetailed({ name, code })
  if (match && !match.weak) return classified(match.category, CLASSIFICATION_SOURCES.WORD_LIST)

  if (isGenericModuleName(name)) return neutral(CLASSIFICATION_SOURCES.GENERIC_NAME)

  const exact = matchTableEntry(name, entries)
  if (exact) return classified(categoryOf(exact), CLASSIFICATION_SOURCES.TABLE)

  if (match) return classified(match.category, CLASSIFICATION_SOURCES.WORD_LIST_WEAK)

  const part = matchTablePartEntry(name, entries)
  if (part) return classified(categoryOf(part), CLASSIFICATION_SOURCES.TABLE_PART)

  const typoCategory = matchSubjectCategoryByTypo({ name, code })
  if (typoCategory) return classified(typoCategory, CLASSIFICATION_SOURCES.WORD_LIST_TYPO)

  return neutral(CLASSIFICATION_SOURCES.NONE)
}

/** Auch schwache Wortlisten-Treffer zur Nachberechnung vormerken. */
export const isCategoryMiss = ({ source }) => UNCERTAIN_SOURCES.has(source)
