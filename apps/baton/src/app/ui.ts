import { useSyncExternalStore } from 'react'

/** What can be asked about the issues someone points at or has selected. */
export type Ask =
  | 'status'
  | 'holder'
  | 'priority'
  | 'labels'
  | 'project'
  | 'cycle'
  | 'estimate'
  | 'due'
  | 'parent'
  | 'blocks'
  | 'blocked'
  | 'related'
  | 'duplicate'
  | 'snooze'

interface Ui {
  /** The row or card the keyboard or the pointer is on, or the issue that is open. */
  active: string | null
  selected: string[]
  asking: { what: Ask; ids: string[]; anchor: Element | null } | null
  /** The issue in the panel beside the list follows the active row. */
  peek: boolean
  /** New issue, with what is already known about it. */
  creating: Record<string, unknown> | null
  passing: string[] | null
  commands: false | 'all' | 'issue'
}

let ui: Ui = {
  active: null,
  selected: [],
  asking: null,
  peek: false,
  creating: null,
  passing: null,
  commands: false,
}
const listeners = new Set<() => void>()
const read = () => ui

export function setUi(next: Partial<Ui>) {
  ui = { ...ui, ...next }
  for (const listener of listeners) listener()
}
export const getUi = read
export function useUi<T>(choose: (ui: Ui) => T): T {
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
  return useSyncExternalStore(
    subscribe,
    () => choose(ui),
    () => choose(ui),
  )
}

/** The selected issues, or else the one that is pointed at. */
export const targets = () => (ui.selected.length ? ui.selected : ui.active ? [ui.active] : [])

export function ask(what: Ask, ids = targets(), anchor: Element | null = null) {
  if (!ids.length) return
  setUi({ asking: { what, ids, anchor } })
}

/** Where a list stands that was opened by a key: at the row, the property on the page, or the bar. */
export function anchorFor(what: Ask, ids: string[]) {
  const shown = (selector: string) =>
    [...document.querySelectorAll(selector)].find((el) => el.getBoundingClientRect().width > 0)
  return (
    (ids.length > 1 && shown('[data-slot=action-bar] section')) ||
    shown(`[data-ask="${what}"]`) ||
    shown(`[data-row="${ids[0]}"] [data-anchor]`) ||
    shown(`[data-card="${ids[0]}"]`) ||
    shown('[data-anchor-page]') ||
    document.body
  )
}
