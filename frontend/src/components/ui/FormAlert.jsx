export default function FormAlert({ message }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-2xl bg-error/10 px-4 py-2 text-sm text-error">
      {message}
    </p>
  )
}
