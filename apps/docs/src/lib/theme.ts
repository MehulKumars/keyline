import { themes } from '@tokens/themes'
import { useSyncExternalStore } from 'react'

/**
 * The theme lives on <html>. index.html sets it before the first paint, this keeps it
 * in step with the switcher, the browser storage and every preview frame.
 */
export interface Look {
  theme: string
  mode: 'light' | 'dark'
}

const KEY = 'keyline-look'
/** How the pages are published. The browser knows better a moment later. */
const FIRST: Look = { theme: 'primer', mode: 'light' }
const root = typeof document === 'undefined' ? null : document.documentElement
const read = (): Look => {
  const [theme, dark] = [root?.dataset.theme ?? FIRST.theme, root?.classList.contains('dark')]
  // The same object when nothing is different, so nothing is drawn twice.
  return theme === FIRST.theme && !dark ? FIRST : { theme, mode: dark ? 'dark' : 'light' }
}

let look = read()
const listeners = new Set<() => void>()

/** Writes a look on a document. Transitions are off for one frame, so the change snaps. */
export function dress(target: HTMLElement, next: Look) {
  target.classList.add('theme-switching')
  target.dataset.theme = next.theme
  target.classList.toggle('dark', next.mode === 'dark')
  requestAnimationFrame(() => requestAnimationFrame(() => target.classList.remove('theme-switching')))
}

export function setLook(change: Partial<Look>) {
  look = { ...look, ...change }
  if (root) dress(root, look)
  try {
    localStorage.setItem(KEY, JSON.stringify(look))
  } catch {
    // Storage can be blocked. The theme still works, it is just not remembered.
  }
  for (const tell of listeners) tell()
}

const subscribe = (tell: () => void) => {
  listeners.add(tell)
  return () => listeners.delete(tell)
}

export const useLook = () =>
  useSyncExternalStore(
    subscribe,
    () => look,
    () => FIRST,
  )
export const useThemeSpec = () => {
  const { theme } = useLook()
  return themes.find((t) => t.id === theme) ?? themes[0]!
}
