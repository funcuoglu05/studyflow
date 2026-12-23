/** Seitentitel (h1) mit optionalem grauen Untertitel und optionaler Aktion rechts. */
export default function PageHeader({ title, description, action }) {
  const heading = <h1 className="text-[23px]/8 font-bold text-ink md:text-[34px]/10">{title}</h1>
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      {description ? (
        <div className="min-w-0">
          {heading}
          <p className="mt-1 text-sm text-ink-muted md:text-[17px]/6">{description}</p>
        </div>
      ) : (
        heading
      )}
      {action}
    </div>
  )
}
