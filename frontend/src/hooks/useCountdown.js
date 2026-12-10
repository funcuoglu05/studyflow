import { useCallback, useEffect, useState } from 'react'

const TICK_MS = 1000

/** Zählt Sekunden bis 0 herunter; start(seconds) beginnt neu. */
export function useCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    if (secondsLeft <= 0) return undefined
    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), TICK_MS)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  const start = useCallback((seconds) => setSecondsLeft(seconds), [])

  return { secondsLeft, isRunning: secondsLeft > 0, start }
}
