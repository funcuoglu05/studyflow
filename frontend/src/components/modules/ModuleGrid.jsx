import ModuleCard from './ModuleCard'

export default function ModuleGrid({ modules, onEdit, onDelete }) {
  return (
    <ul className="mt-6 grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
      {modules.map((module) => (
        <li key={module.id} className="grid">
          <ModuleCard module={module} onEdit={onEdit} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  )
}
