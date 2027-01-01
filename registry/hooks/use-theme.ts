'use client'

import { useSyncExternalStore } from 'react'
import { DARK, KEY } from '@/lib/theme-script'

export type ThemeMode = 'light' | 'dark' | 'system'

interface Choice {
  mode: ThemeMode
  /** Value of `data-theme` on <html>. Null leaves the attribute alone. */
  theme: string | null
}

const DEFAULT: Choice = { mode: 'system', theme: null }
const listeners = /* @__PURE__ */ new Set<() => void>()
let choice: Choice | null = null

/** Storage can be missing or blocked: private windows, sandboxed frames, full disks. */
function read(): Choice {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return {
      mode: ['light', 'dark'].includes(saved.mode) ? saved.mode : 'system',
      theme: typeof saved.theme === 'string' ? saved.theme : null,
    }
  } catch {
    return DEFAULT
  }
}

const systemDark = () => typeof matchMedia === 'function' && matchMedia(DARK).matches
const isDark = (c: Choice) => (c.mode === 'system' ? systemDark() : c.mode === 'dark')

function apply(c: Choice) {
  const html = document.documentElement
  // Without this every border and background on the page would fade on its own clock.
  html.classList.add('theme-switching')
  html.classList.toggle('dark', isDark(c))
  if (c.theme) html.dataset.theme = c.theme
  html.getBoundingClientRect()
  requestAnimationFrame(() => html.classList.remove('theme-switching'))
}

function update(next: Partial<Choice>) {
  choice = { ...current(), ...next }
  if (next.theme === null) delete document.documentElement.dataset.theme
  try {
    localStorage.setItem(KEY, JSON.stringify(choice))
  } catch {
    // The choice still holds until the page is closed.
  }
  apply(choice)
  for (const l of listeners) l()
}

const current = () => {
  choice ??= read()
  return choice
}

function refresh() {
  choice = read()
  apply(choice)
  for (const l of listeners) l()
}
const systemChanged = () => current().mode === 'system' && refresh()
const elsewhere = (e: StorageEvent) => e.key === KEY && refresh()

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    apply(current())
    matchMedia(DARK).addEventListener('change', systemChanged)
    window.addEventListener('storage', elsewhere)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    matchMedia(DARK).removeEventListener('change', systemChanged)
    window.removeEventListener('storage', elsewhere)
  }
}

/** Light, dark or system, and which theme. Shared by every component that calls it, and by other open tabs. */
export function useTheme() {
  const { mode, theme } = useSyncExternalStore(subscribe, current, () => DEFAULT)
  const dark = useSyncExternalStore(
    subscribe,
    () => isDark(current()),
    () => false,
  )
  return {
    mode,
    theme,
    /** What is on screen now, with `system` already worked out. */
    dark,
    setMode: (next: ThemeMode) => update({ mode: next }),
    setTheme: (next: string | null) => update({ theme: next }),
  }
}
