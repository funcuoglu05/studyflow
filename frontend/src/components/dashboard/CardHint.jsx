/** Kurzer Hinweis in einer Dashboard-Karte, z. B. wenn es nichts anzuzeigen gibt. */
export default function CardHint({ children }) {
  return <p className="mt-3 rounded-2xl bg-tone-purple-bg/60 px-4 py-3 text-ink">{children}</p>
}
