'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

export interface Hotkey {
  /**
   * `c`, `shift+v`, `mod+k` (Cmd on a Mac, Ctrl elsewhere), `?`, or two keys after each other: `g i`.
   * Several ways to do the same thing are an array.
   */
  keys: string | string[]
  /** What it does, as said in the shortcut sheet: "Open the inbox". Without it the sheet leaves it out. */
  label?: string
  /** Heading in the shortcut sheet. */
  group?: string
  run: (event: KeyboardEvent) => void
  /** Off for now, and not in the sheet. */
  disabled?: boolean
  /** Also while someone types or a dialog is open. Only for combinations with `mod`. */
  anywhere?: boolean
}

interface Entry {
  list: { current: Hotkey[] }
  /** Counted while rendering, where a parent comes before its children. Effects run the other way round. */
  order: number
}

const live: Entry[] = []
const watchers = /* @__PURE__ */ new Set<() => void>()
let version = 0
let counted = 0
let waiting: { key: string; until: number } | null = null
let listening = false

/** How long the second key of `g i` may take. */
const PAUSE = 1200
/**
 * Things on top of the page. A list box in the page itself, such as an inbox, is not one of them.
 * Give a panel that stays beside the page `data-hotkeys="on"` to be passed over.
 */
const SURFACE = [
  '[role=dialog]',
  '[role=alertdialog]',
  '[role=menu]',
  '[data-side][role=listbox]',
  '[data-side] [role=listbox]',
]
  .map((one) => `${one}:not([data-hotkeys=on], [data-hotkeys=on] *)`)
  .join()

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches('textarea, select, input:not([type=checkbox], [type=radio], [type=button], [type=range])'))

/** One press as text, in the way `keys` is written. */
function pressed(event: KeyboardEvent) {
  const key = event.key === ' ' ? 'space' : event.key.toLowerCase()
  const mod = isMac() ? event.metaKey : event.ctrlKey
  // Shift is part of a sign such as "?", so it only counts with letters and named keys.
  const shift = event.shiftKey && (key.length > 1 || /\p{L}/u.test(key))
  return `${mod ? 'mod+' : ''}${event.altKey ? 'alt+' : ''}${shift ? 'shift+' : ''}${key}`
}

const waysOf = (hotkey: Hotkey) => (Array.isArray(hotkey.keys) ? hotkey.keys : [hotkey.keys])

function onKeyDown(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing) return
  if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return
  const press = pressed(event)
  const writing = typing(event.target)
  const covered = document.querySelector(SURFACE)
  const first = waiting && waiting.until > Date.now() ? waiting.key : null
  waiting = null

  const find = (wanted: string) => {
    // The innermost and newest wins, so a screen can take over a key from the shell around it.
    for (const entry of live)
      for (const hotkey of entry.list.current) {
        if (hotkey.disabled || (writing && !hotkey.anywhere)) continue
        // Something on top has the keyboard, unless this can run anywhere.
        if (covered && !hotkey.anywhere) continue
        if (waysOf(hotkey).includes(wanted)) return hotkey
      }
  }

  const hit = (first && find(`${first} ${press}`)) || find(press)
  if (hit) {
    // Holding a key down moves through a list, but must not open ten dialogs.
    if (event.repeat && !/arrow|^[jk]$/.test(press)) return
    event.preventDefault()
    hit.run(event)
    return
  }
  const starts =
    !writing &&
    !covered &&
    live.some((e) =>
      e.list.current.some((h) => !h.disabled && waysOf(h).some((k) => k.startsWith(`${press} `))),
    )
  if (starts) waiting = { key: press, until: Date.now() + PAUSE }
}

const changed = () => {
  version++
  for (const tell of watchers) tell()
}

/**
 * Single keys, combinations and two keys after each other. Nothing runs while someone types,
 * or while a dialog or menu is open. Everything in use can be read with `useHotkeyList`.
 */
export function useHotkeys(hotkeys: Hotkey[]) {
  const list = useRef(hotkeys)
  const [order] = useState(() => counted++)
  useEffect(() => {
    list.current = hotkeys
  })
  useEffect(() => {
    const entry = { list, order }
    live.push(entry)
    live.sort((a, b) => b.order - a.order)
    if (!listening) {
      window.addEventListener('keydown', onKeyDown)
      listening = true
    }
    changed()
    return () => {
      live.splice(live.indexOf(entry), 1)
      if (!live.length) {
        window.removeEventListener('keydown', onKeyDown)
        listening = false
      }
      changed()
    }
  }, [order])
}

/** Every hotkey that works right now and has a label. Those of the innermost screen come first. */
export function useHotkeyList(): Hotkey[] {
  useSyncExternalStore(
    (tell) => {
      watchers.add(tell)
      return () => watchers.delete(tell)
    },
    () => version,
    () => 0,
  )
  return live.flatMap((entry) => entry.list.current.filter((h) => h.label && !h.disabled))
}

const NAMES: Record<string, string> = {
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  escape: 'Esc',
  enter: 'Enter',
  space: 'Space',
  backspace: 'Backspace',
  delete: 'Del',
  tab: 'Tab',
}

/** `mod+shift+k` as the keys someone sees on their keyboard: ⌘ ⇧ K on a Mac, Ctrl Shift K elsewhere. */
export function keyNames(keys: string, mac = isMac()): string[] {
  const first = keys
    .trim()
    .split(/\s+/)
    .map((press) =>
      press.split('+').map((key) => {
        if (key === 'mod') return mac ? '⌘' : 'Ctrl'
        if (key === 'shift') return mac ? '⇧' : 'Shift'
        if (key === 'alt') return mac ? '⌥' : 'Alt'
        return NAMES[key] ?? (key.length === 1 ? key.toUpperCase() : key)
      }),
    )
  return first.flatMap((press, i) => (i ? ['then', ...press] : press))
}
