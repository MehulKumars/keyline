'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'

const never = () => () => {}

/**
 * `false` on a server and while the browser takes the page over, `true` from then on and before anything is painted.
 * For what only the reader's own browser knows: the hour, the time zone, the size of the screen.
 */
export const useInBrowser = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  )

/**
 * The time it is, and nothing until that is known. A page can be drawn hours or weeks before somebody reads it, so
 * whoever drew it must not say what today is.
 */
export function useNow(given?: Date, every = 30_000) {
  const here = useInBrowser()
  const [clock, setClock] = useState(() => new Date())
  const own = !given
  useEffect(() => {
    if (!own || !every) return
    const timer = setInterval(() => setClock(new Date()), every)
    return () => clearInterval(timer)
  }, [own, every])
  return given ?? (here ? clock : undefined)
}
