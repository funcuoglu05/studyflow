import FilterSelect from './FilterSelect'

export const ALL_MODULES_LABEL = 'Modul: alle'

const toOptions = (modules) => modules.map(({ id, name }) => ({ value: id, label: name }))

/** Auswahlfeld "Modul: alle" oder ein eigenes Modul; `onChange` erhält die Modul-ID oder null. `compact` siehe FilterSelect. */
export default function ModuleFilterSelect({ modules, value, onChange, compact = false }) {
  return (
    <FilterSelect label="Nach Modul filtern" allLabel={ALL_MODULES_LABEL} options={toOptions(modules)} value={value} onChange={onChange} compact={compact} />
  )
}
