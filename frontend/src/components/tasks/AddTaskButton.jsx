import { Plus } from 'lucide-react'
import Button from '../ui/Button'

export default function AddTaskButton({ onClick }) {
  return (
    <Button size="inlineWide" className="w-full md:w-auto" onClick={onClick}>
      <Plus aria-hidden="true" className="size-5" strokeWidth={2.5} />
      Neue Aufgabe
    </Button>
  )
}
