import { SearchX } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'

/** Unbekanntes, gelöschtes oder fremdes Modul in der URL der Aufgabenübersicht. */
export default function ModuleNotFound() {
  return (
    <EmptyState
      icon={SearchX}
      title="Modul nicht gefunden"
      text="Dieses Modul gibt es nicht oder es gehört nicht zu deinem Konto."
      action={
        <Button to={PATHS.MODULES} variant="outline" size="inline">
          Zur Modulübersicht
        </Button>
      }
    />
  )
}
