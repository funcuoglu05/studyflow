import { CheckCheck } from 'lucide-react'
import Button from '../ui/Button'

/** "Alle als gelesen markieren" im Stil von "Neue Aufgabe"; auf dem Smartphone volle Breite. */
export default function MarkAllReadButton({ onClick, disabled }) {
  return (
    <Button size="inline" className="w-full md:w-auto md:px-8 md:text-[17px]" onClick={onClick} disabled={disabled}>
      <CheckCheck aria-hidden="true" className="size-5" strokeWidth={2.5} />
      Alle als gelesen markieren
    </Button>
  )
}
