/** Seitentitel (h1) mit optionaler Aktion rechts. */
export default function PageHeader({ title, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-[23px]/8 font-bold text-ink md:text-[34px]/10">{title}</h1>
      {action}
    </div>
  )
}
