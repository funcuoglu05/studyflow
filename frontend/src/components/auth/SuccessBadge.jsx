import { Check } from 'lucide-react'

export default function SuccessBadge() {
  return (
    <span className="flex size-16 items-center justify-center rounded-full bg-brand-teal/20">
      <span className="flex size-10 items-center justify-center rounded-full bg-brand-teal">
        <Check aria-hidden="true" className="size-6 text-white" strokeWidth={3} />
      </span>
    </span>
  )
}
