'use client'

import { ArrowCounterClockwiseIcon, WarningIcon } from '@phosphor-icons/react'
import { type ComponentProps, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface BindingAction {
  id: string
  label: string
  /** Heading it stands under. Keep actions of one group together. */
  group?: string
}

/** For each action up to two codes, as in `KeyboardEvent.code`, or `Mouse0` to `Mouse4`. */
export type Bindings = Record<string, string[]>

export interface KeyBindingsProps extends Omit<ComponentProps<'section'>, 'onChange'> {
  actions: BindingAction[]
  value: Bindings
  onChange: (value: Bindings) => void
  /** What Reset goes back to. */
  defaults: Bindings
}

const NAMES: Record<string, string> = {
  Space: 'Space',
  ShiftLeft: 'Left Shift',
  ShiftRight: 'Right Shift',
  ControlLeft: 'Left Ctrl',
  ControlRight: 'Right Ctrl',
  AltLeft: 'Left Alt',
  AltRight: 'Right Alt',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  Mouse0: 'Left click',
  Mouse1: 'Wheel click',
  Mouse2: 'Right click',
  Mouse3: 'Mouse back',
  Mouse4: 'Mouse forward',
}

/** Codes name a place on the keyboard. The map gives the letter printed there, so AZERTY players read Z and not W. */
export function keyName(code: string, layout?: Map<string, string>) {
  const printed = layout?.get(code)
  if (NAMES[code]) return NAMES[code]
  if (printed) return printed.toUpperCase()
  return code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')
}

const same = (a: string[] = [], b: string[] = []) => a.length === b.length && a.every((c, i) => c === b[i])

/** Every action with its keys. Press one, then the new key. A key that is taken asks before it moves. */
export function KeyBindings({ actions, value, onChange, defaults, className, ...props }: KeyBindingsProps) {
  const [wait, setWait] = useState<{ id: string; at: number } | null>(null)
  const [clash, setClash] = useState<{ id: string; at: number; code: string; other: string } | null>(null)
  const [layout, setLayout] = useState<Map<string, string>>()
  const back = useRef<HTMLButtonElement | null>(null)
  const here = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (clash) here.current?.focus()
  }, [clash])
  const label = (id: string) => actions.find((a) => a.id === id)?.label ?? id

  useEffect(() => {
    const board = (navigator as { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }).keyboard
    board?.getLayoutMap?.().then(setLayout, () => {})
  }, [])

  const put = (id: string, at: number, code: string, from?: string) => {
    const next = { ...value }
    if (from) next[from] = (next[from] ?? []).filter((c) => c !== code)
    const keys = [...(next[id] ?? [])].filter((c) => c !== code)
    keys[Math.min(at, keys.length)] = code
    next[id] = keys
    onChange(next)
  }
  const take = useRef<(code: string) => void>(() => {})
  useEffect(() => {
    take.current = (code) => {
      if (!wait) return
      const { id, at } = wait
      setWait(null)
      if (code === 'Escape') return
      if (code === 'Backspace') {
        onChange({ ...value, [id]: (value[id] ?? []).filter((_, i) => i !== at) })
        return
      }
      const other = actions.find((a) => a.id !== id && value[a.id]?.includes(code))
      if (other) setClash({ id, at, code, other: other.id })
      else put(id, at, code)
    }
  })

  const listening = wait !== null
  useEffect(() => {
    if (!listening) return
    const stop = (e: Event) => {
      e.preventDefault()
      e.stopPropagation()
    }
    const key = (e: KeyboardEvent) => {
      stop(e)
      if (!e.repeat) take.current(e.code)
    }
    const mouse = (e: MouseEvent) => {
      stop(e)
      take.current(`Mouse${e.button}`)
    }
    // The click that ends listening must not press the button under it.
    const swallow = (e: Event) => stop(e)
    const leave = () => setWait(null)
    window.addEventListener('keydown', key, true)
    window.addEventListener('mousedown', mouse, true)
    window.addEventListener('contextmenu', swallow, true)
    window.addEventListener('blur', leave)
    return () => {
      window.removeEventListener('keydown', key, true)
      window.removeEventListener('mousedown', mouse, true)
      window.removeEventListener('blur', leave)
      // Both arrive after mousedown has already ended the listening.
      const once = { capture: true, once: true }
      window.addEventListener('click', swallow, once)
      setTimeout(() => {
        window.removeEventListener('click', swallow, true)
        window.removeEventListener('contextmenu', swallow, true)
      }, 250)
    }
  }, [listening])

  const groups = [...new Set(actions.map((a) => a.group ?? ''))]
  const missing = actions.filter((a) => !value[a.id]?.length)
  const changed = actions.some((a) => !same(value[a.id], defaults[a.id]))

  return (
    <section
      data-slot="key-bindings"
      aria-label="Keys"
      className={cn('w-full max-w-2xl text-foreground', className)}
      {...props}
    >
      <div className="grid gap-8">
        {groups.map((group) => (
          <div key={group}>
            {group && <h3 className="mb-2 font-semibold text-lg">{group}</h3>}
            <ul className="divide-y border-y">
              {actions
                .filter((a) => (a.group ?? '') === group)
                .map((a) => {
                  const keys = value[a.id] ?? []
                  const mine = clash?.id === a.id ? clash : null
                  return (
                    <li key={a.id} className="py-2">
                      <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-1.5 sm:gap-2">
                        <span className="min-w-0">
                          {a.label}
                          {!keys.length && (
                            <span className="block text-sm text-warning-text">Has no key</span>
                          )}
                        </span>
                        {[0, 1].map((at) => {
                          const on = wait?.id === a.id && wait.at === at
                          const code = keys[at]
                          return (
                            <Button
                              key={at}
                              variant={on ? 'soft' : code ? 'secondary' : 'ghost'}
                              aria-label={
                                on
                                  ? `Press a key for ${a.label}`
                                  : `${a.label}, ${at ? 'second' : 'first'} key: ${code ? keyName(code, layout) : 'none'}`
                              }
                              onClick={(e) => {
                                back.current = e.currentTarget
                                setClash(null)
                                setWait({ id: a.id, at })
                              }}
                              className={cn(
                                'w-24 px-1 sm:w-32',
                                on && 'outline-2 outline-ring',
                                !code && !on && 'text-muted-foreground',
                              )}
                            >
                              <span className="truncate">
                                {on ? 'Press a key' : code ? keyName(code, layout) : 'None'}
                              </span>
                            </Button>
                          )
                        })}
                        <span className="w-control-md">
                          {!same(keys, defaults[a.id]) && (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Reset ${a.label}`}
                              className="text-muted-foreground"
                              onClick={() => {
                                setClash(null)
                                // A default that someone else holds now goes through the same question.
                                const want = defaults[a.id] ?? []
                                const other = actions.find(
                                  (o) => o.id !== a.id && value[o.id]?.some((c) => want.includes(c)),
                                )
                                const code = value[other?.id ?? '']?.find((c) => want.includes(c))
                                if (other && code)
                                  setClash({ id: a.id, at: want.indexOf(code), code, other: other.id })
                                else onChange({ ...value, [a.id]: want })
                              }}
                            >
                              <ArrowCounterClockwiseIcon />
                            </Button>
                          )}
                        </span>
                      </div>
                      {mine && (
                        <div
                          role="alert"
                          className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-muted p-3 text-sm"
                        >
                          <WarningIcon aria-hidden weight="bold" className="size-4 text-warning-text" />
                          <p className="min-w-48 flex-1">
                            {keyName(mine.code, layout)} is used for “{label(mine.other)}”.
                            {value[mine.other]?.length === 1 && ' That would have no key.'}
                          </p>
                          <span className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setClash(null)
                                back.current?.focus()
                              }}
                            >
                              Leave it
                            </Button>
                            <Button
                              size="sm"
                              variant="soft"
                              ref={here}
                              onClick={() => {
                                put(mine.id, mine.at, mine.code, mine.other)
                                setClash(null)
                                back.current?.focus()
                              }}
                            >
                              Use it here
                            </Button>
                          </span>
                        </div>
                      )}
                    </li>
                  )
                })}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p role="status" className="text-muted-foreground text-sm">
          {listening
            ? 'Esc leaves it as it was, Backspace removes the key.'
            : missing.length
              ? `Without a key: ${missing.map((a) => a.label).join(', ')}.`
              : 'Every action has a key.'}
        </p>
        <Button
          variant="outline"
          disabled={!changed}
          onClick={() => {
            setClash(null)
            onChange(defaults)
          }}
        >
          Reset all keys
        </Button>
      </div>
    </section>
  )
}
