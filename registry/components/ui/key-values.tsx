'use client'

import { EyeIcon, EyeSlashIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { type ClipboardEvent, type ComponentProps, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/cn'

export interface KeyValue {
  id: string
  name: string
  value: string
}

export interface KeyValuesProps extends Omit<ComponentProps<'fieldset'>, 'onChange' | 'value' | 'children'> {
  /** What the list is, for example "Variables for production". */
  label: string
  value: KeyValue[]
  onValueChange: (next: KeyValue[]) => void
  disabled?: boolean
}

/** Reads the text of a .env file: comments, `export`, quotes and `\n` inside double quotes. */
export function parseEnv(text: string): { name: string; value: string }[] {
  const line = /^[ \t]*(?:export[ \t]+)?([\w.-]+)[ \t]*=[ \t]*("(?:\\.|[^"\\])*"|'[^']*'|[^\r\n]*)/gm
  return [...text.matchAll(line)].map(([, name = '', raw = '']) => {
    if (raw.startsWith('"') && raw.endsWith('"') && raw.length > 1) {
      return {
        name,
        value: raw
          .slice(1, -1)
          .replace(/\\n/g, '\n')
          .replace(/\\(["\\])/g, '$1'),
      }
    }
    if (raw.startsWith("'") && raw.endsWith("'") && raw.length > 1) return { name, value: raw.slice(1, -1) }
    return { name, value: raw.replace(/\s+#.*$/, '').trim() }
  })
}

/** What is wrong with each row, by id. Use it before saving too. An untouched last row is fine. */
export function checkKeyValues(rows: KeyValue[]): Record<string, string> {
  const wrong: Record<string, string> = {}
  const seen = new Set<string>()
  for (const row of rows) {
    const name = row.name.trim()
    if (!name && !row.value) continue
    if (!name) wrong[row.id] = 'This value has no name.'
    else if (!/^[A-Za-z_]\w*$/.test(name)) {
      wrong[row.id] = /^\d/.test(name)
        ? 'A name cannot start with a number.'
        : 'Use letters, numbers and _ only.'
    } else if (seen.has(name)) wrong[row.id] = `${name} is already in the list. Only one can stay.`
    seen.add(name)
  }
  return wrong
}

const newRow = (name = '', value = ''): KeyValue => ({ id: crypto.randomUUID(), name, value })

/** Edits names with secret values. Pasting a whole .env file into any name fills the list. */
export function KeyValues({ label, value, onValueChange, disabled, className, ...props }: KeyValuesProps) {
  const id = useId()
  const list = useRef<HTMLUListElement>(null)
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set())
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set())
  const [news, setNews] = useState('')
  const wrong = checkKeyValues(value)
  const allShown = value.length > 0 && value.every((row) => shown.has(row.id))

  function change(row: KeyValue, part: Partial<KeyValue>) {
    onValueChange(value.map((old) => (old.id === row.id ? { ...old, ...part } : old)))
  }
  function focusRow(index: number) {
    requestAnimationFrame(() => {
      const names = list.current?.querySelectorAll<HTMLInputElement>('input[data-part=name]')
      names?.[Math.max(0, Math.min(index, names.length - 1))]?.focus()
    })
  }
  function add() {
    onValueChange([...value, newRow()])
    setNews('')
    focusRow(value.length)
  }
  function remove(row: KeyValue, index: number) {
    onValueChange(value.filter((old) => old.id !== row.id))
    setNews(`${row.name || 'Empty row'} removed.`)
    focusRow(index)
  }
  function paste(event: ClipboardEvent, row?: KeyValue) {
    const found = parseEnv(event.clipboardData.getData('text'))
    if (found.length === 0) return
    event.preventDefault()
    // A name that is there already takes the new value, so pasting twice changes nothing.
    const next = value.filter((old) => old.id !== row?.id || old.name || old.value)
    let replaced = 0
    for (const item of found) {
      const at = next.findIndex((old) => old.name === item.name)
      const old = next[at]
      if (old) {
        next[at] = { ...old, value: item.value }
        replaced++
      } else next.push(newRow(item.name, item.value))
    }
    onValueChange(next)
    const added = found.length - replaced
    setNews([added && `${added} added`, replaced && `${replaced} replaced`].filter(Boolean).join(', '))
    focusRow(next.length)
  }

  return (
    <fieldset
      data-slot="key-values"
      disabled={disabled}
      className={cn('@container grid w-full min-w-0 gap-3', className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <legend className="contents">
          <span className="font-semibold">{label}</span>
        </legend>
        {value.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShown(allShown ? new Set() : new Set(value.map((row) => row.id)))}
          >
            {allShown ? <EyeSlashIcon /> : <EyeIcon />}
            {allShown ? 'Hide values' : 'Show values'}
          </Button>
        )}
      </div>

      {value.length === 0 ? (
        // biome-ignore lint/a11y/noStaticElementInteractions: the button inside is the way in, pasting is a shortcut
        <div
          className="grid justify-items-start gap-3 rounded-lg border border-border border-dashed p-5"
          onPaste={paste}
        >
          <p className="max-w-[52ch] text-muted-foreground text-sm">
            No variables yet. Add them one by one, or copy your .env file and paste it into the first name.
          </p>
          <Button variant="secondary" onClick={add}>
            <PlusIcon />
            Add variable
          </Button>
        </div>
      ) : (
        <>
          <ul ref={list} className="grid gap-3 @lg:gap-2">
            {value.map((row, index) => {
              const problem = left.has(row.id) || row.name ? wrong[row.id] : undefined
              const open = shown.has(row.id)
              const called = row.name || `row ${index + 1}`
              return (
                <li
                  key={row.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1.5 @lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setLeft((old) => new Set(old).add(row.id))
                    }
                  }}
                >
                  <Input
                    data-part="name"
                    aria-label={`Name ${index + 1}`}
                    aria-invalid={problem ? true : undefined}
                    aria-describedby={problem ? `${id}-${row.id}` : undefined}
                    placeholder="DATABASE_URL"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="font-mono"
                    value={row.name}
                    onChange={(event) => change(row, { name: event.target.value })}
                    onPaste={(event) => paste(event, row)}
                  />
                  <InputGroup className="col-start-1 @lg:col-start-auto">
                    <InputGroupInput
                      aria-label={`Value of ${called}`}
                      type={open ? 'text' : 'password'}
                      // Keeps password managers from offering to save a server secret.
                      autoComplete="off"
                      data-1p-ignore
                      data-lpignore="true"
                      spellCheck={false}
                      placeholder="Value"
                      className="font-mono"
                      value={row.value}
                      onChange={(event) => change(row, { value: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.key !== 'Enter' || index !== value.length - 1) return
                        event.preventDefault()
                        if (row.name) add()
                      }}
                    />
                    <InputGroupButton
                      size="icon-sm"
                      aria-label={`Show the value of ${called}`}
                      aria-pressed={open}
                      onClick={() =>
                        setShown((old) => {
                          const next = new Set(old)
                          if (!next.delete(row.id)) next.add(row.id)
                          return next
                        })
                      }
                    >
                      {open ? <EyeSlashIcon /> : <EyeIcon />}
                    </InputGroupButton>
                  </InputGroup>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${called}`}
                    className="col-start-2 row-start-1 text-muted-foreground @lg:col-start-3"
                    onClick={() => remove(row, index)}
                  >
                    <TrashIcon />
                  </Button>
                  {problem && (
                    <p id={`${id}-${row.id}`} className="col-span-full text-destructive-text text-sm">
                      {problem}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button variant="secondary" onClick={add}>
              <PlusIcon />
              Add variable
            </Button>
            <p role="status" className="text-muted-foreground text-sm">
              {news || 'Paste a whole .env file into any name to fill the list.'}
            </p>
          </div>
        </>
      )}
    </fieldset>
  )
}
