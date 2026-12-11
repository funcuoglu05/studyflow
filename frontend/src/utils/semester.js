// Monate sind 0-basiert: April = 3, Oktober = 9.
const SUMMER_START_MONTH = 3
const WINTER_START_MONTH = 9

/**
 * Semester zu einem Datum: Oktober–März = Wintersemester ("WiSe 2024/25"),
 * April–September = Sommersemester ("SoSe 2025").
 */
export function getSemesterLabel(date = new Date()) {
  const year = date.getFullYear()
  const month = date.getMonth()

  if (month >= SUMMER_START_MONTH && month < WINTER_START_MONTH) return `SoSe ${year}`

  const startYear = month >= WINTER_START_MONTH ? year : year - 1
  const endYearShort = String(startYear + 1).slice(-2)
  return `WiSe ${startYear}/${endYearShort}`
}
