export const HOUR = 3_600_000
export const DAY = 24 * HOUR

/** One clock for the whole page, moved on every minute by the store. */
export const clock = { now: Date.now() }

export const startOfDay = (at: number) => new Date(at).setHours(0, 0, 0, 0)

/** `4d`, `5h`, `12m`. For columns, where every letter counts. */
export function span(ms: number) {
  const minutes = Math.max(0, ms) / 60_000
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))}m`
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)}h`
  const days = Math.round(minutes / 60 / 24)
  return days < 60 ? `${days}d` : `${Math.round(days / 30)}mo`
}

/** The same in words: "4 days". */
export function spanWords(ms: number) {
  const say = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`
  const minutes = Math.max(0, ms) / 60_000
  if (minutes < 60) return say(Math.max(1, Math.round(minutes)), 'minute')
  if (minutes < 60 * 24) return say(Math.round(minutes / 60), 'hour')
  const days = Math.round(minutes / 60 / 24)
  return days < 60 ? say(days, 'day') : say(Math.round(days / 30), 'month')
}

export const ago = (at: number) => `${spanWords(clock.now - at)} ago`

export const shortDate = (at: number) =>
  new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const longDate = (at: number) =>
  new Date(at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

export function dueText(due: number) {
  const days = Math.round((startOfDay(due) - startOfDay(clock.now)) / DAY)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  if (days > 1 && days < 7) return new Date(due).toLocaleDateString('en-GB', { weekday: 'short' })
  return shortDate(due)
}
