import Button from './Button'
import FormAlert from './FormAlert'

/** Fehlermeldung beim Laden mit "Erneut versuchen". */
export default function LoadError({ message, onRetry }) {
  return (
    <div className="mx-auto mt-10 max-w-md space-y-4 text-center">
      <FormAlert message={message} />
      <Button variant="outline" size="inline" onClick={onRetry}>
        Erneut versuchen
      </Button>
    </div>
  )
}
