import { useCallback, useReducer } from 'react'

interface State<T> {
  past: T[]
  now: T
  future: T[]
  /** What the last change was about, and when. A drag is many changes but one step back. */
  last: { key: string; at: number }
}

type Action<T> = { do: 'set'; next: T; key: string; at: number } | { do: 'undo' } | { do: 'redo' }

function step<T>(s: State<T>, a: Action<T>): State<T> {
  if (a.do === 'set') {
    const same = a.key === s.last.key && a.at - s.last.at < 700
    return {
      past: same ? s.past : [...s.past.slice(-80), s.now],
      now: a.next,
      future: [],
      last: { key: a.key, at: a.at },
    }
  }
  const from = a.do === 'undo' ? s.past : s.future
  const next = a.do === 'undo' ? from.at(-1) : from[0]
  if (next === undefined) return s
  const last = { key: '', at: 0 }
  return a.do === 'undo'
    ? { past: s.past.slice(0, -1), now: next, future: [s.now, ...s.future], last }
    : { past: [...s.past, s.now], now: next, future: s.future.slice(1), last }
}

/** A value with undo. Changes with the same key in quick succession count as one step. */
export function useHistory<T>(first: () => T) {
  const [state, act] = useReducer(step<T>, null, () => ({
    past: [],
    now: first(),
    future: [],
    last: { key: '', at: 0 },
  }))
  const set = useCallback((next: T, key: string) => act({ do: 'set', next, key, at: Date.now() }), [])
  const undo = useCallback(() => act({ do: 'undo' }), [])
  const redo = useCallback(() => act({ do: 'redo' }), [])
  return { now: state.now, set, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 }
}
