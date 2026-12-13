/** Seitentitel (h1) mit optionaler Aktion rechts. */
export default function PageHeader({ title, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl font-extrabold text-ink md:text-4xl">{title}</h1>
      {action}
    </div>
  )
}
