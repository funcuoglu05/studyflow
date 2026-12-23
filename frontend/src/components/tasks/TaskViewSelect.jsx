import { TASK_VIEW_OPTIONS } from '../../utils/taskViews'
import FilterSelect from './FilterSelect'

export const ALL_VIEWS_LABEL = 'Status: alle'

/** Auswahlfeld "Status: alle", "Überfällig", "Anstehend (7 Tage)" oder "Offen gesamt"; `onChange` erhält den Wert oder null. */
export default function TaskViewSelect({ value, onChange }) {
  return <FilterSelect label="Nach Status filtern" allLabel={ALL_VIEWS_LABEL} options={TASK_VIEW_OPTIONS} value={value} onChange={onChange} />
}
