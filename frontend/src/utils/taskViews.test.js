import { describe, expect, it } from 'vitest'
import { TASK_VIEWS } from '../routes/paths'
import { filterByView, getTaskView } from './taskViews'

const task = (id, daysUntilDeadline, status = 'todo') => ({ id, daysUntilDeadline, status })
const TASKS = [
  task('gestern', -1),
  task('heute', 0),
  task('in-7', 7),
  task('in-8', 8),
  task('begonnen', 3, 'in_progress'),
  task('erledigt-überfällig', -2, 'done'),
  task('erledigt-bald', 2, 'done'),
]
const ids = (view) => filterByView(TASKS, getTaskView(view)).map(({ id }) => id)

describe('taskViews – gleiche Regeln wie GET /api/dashboard', () => {
  it('überfällig: nicht erledigt, Frist vor heute', () => {
    expect(ids(TASK_VIEWS.OVERDUE)).toEqual(['gestern'])
  })

  it('anstehend: nicht erledigt, heute bis einschließlich in 7 Tagen (8 Tage nicht)', () => {
    expect(ids(TASK_VIEWS.UPCOMING)).toEqual(['heute', 'in-7', 'begonnen'])
  })

  it('offen: alle nicht erledigten', () => {
    expect(ids(TASK_VIEWS.OPEN)).toEqual(['gestern', 'heute', 'in-7', 'in-8', 'begonnen'])
  })

  it.each([null, '', 'unbekannt'])('ohne oder mit unbekannter Ansicht (%s) alle Aufgaben', (value) => {
    expect(getTaskView(value)).toBeNull()
    expect(ids(value)).toHaveLength(TASKS.length)
  })
})
