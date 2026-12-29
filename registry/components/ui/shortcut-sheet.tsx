'use client'

import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Fragment, useState } from 'react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { type Hotkey, keyNames, useHotkeyList, useHotkeys } from '@/hooks/use-hotkeys'
import { cn } from '@/lib/cn'

/** The keys of one hotkey, drawn as keys. `mod+k` is ⌘ K on a Mac and Ctrl K elsewhere. */
export function Keys({ keys, className }: { keys: string; className?: string }) {
  return (
    <KbdGroup className={className}>
      {keyNames(keys).map((name, i) =>
        name === 'then' ? (
          <span key={i} className="px-0.5 text-muted-foreground text-xs">
            then
          </span>
        ) : (
          <Kbd key={i}>{name}</Kbd>
        ),
      )}
    </KbdGroup>
  )
}

/** Headings in the order they were first seen, and every way of doing a thing only once. */
function groups(list: Hotkey[], query: string) {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const found = new Map<string, Map<string, string[]>>()
  for (const { keys, label = '', group = 'Everywhere' } of list) {
    const text = `${label} ${group}`.toLocaleLowerCase()
    if (!words.every((word) => text.includes(word))) continue
    const rows = found.get(group) ?? found.set(group, new Map()).get(group)!
    if (!rows.has(label)) rows.set(label, Array.isArray(keys) ? keys : [keys])
  }
  return [...found]
}

export interface ShortcutListProps {
  /** Left out, it lists every hotkey with a label that works on this screen. */
  hotkeys?: Hotkey[]
  className?: string
}

/** Every shortcut under its heading, with a search. */
export function ShortcutList({ hotkeys, className }: ShortcutListProps) {
  const working = useHotkeyList()
  const [query, setQuery] = useState('')
  const found = groups(hotkeys ?? working, query)
  return (
    <div data-slot="shortcut-list" className={cn('grid content-start gap-5', className)}>
      <InputGroup>
        <InputGroupAddon>
          <MagnifyingGlassIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Search shortcuts"
          placeholder="Search shortcuts"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </InputGroup>
      {found.length === 0 && (
        <p className="py-6 text-center text-muted-foreground text-sm">
          No shortcut for that. Try another word.
        </p>
      )}
      {found.map(([group, rows]) => (
        <section key={group} aria-label={group}>
          <h3 className="pb-1 font-semibold text-sm">{group}</h3>
          <dl className="divide-y divide-border">
            {[...rows].map(([label, ways]) => (
              <div
                key={label}
                className="flex min-h-control-md items-center justify-between gap-4 py-1 text-sm"
              >
                <dt className="min-w-0">{label}</dt>
                <dd className="flex shrink-0 items-center gap-1.5">
                  {ways.map((keys, i) => (
                    <Fragment key={keys}>
                      {i > 0 && <span className="text-muted-foreground text-xs">or</span>}
                      <Keys keys={keys} />
                    </Fragment>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}

/** The list in a panel at the side. `?` opens it from anywhere on the page. */
export function ShortcutSheet({
  open: openProp,
  onOpenChange,
  hotkey = '?',
  title = 'Keyboard shortcuts',
  hotkeys,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** `false` turns the key off. */
  hotkey?: string | false
  title?: string
  hotkeys?: Hotkey[]
}) {
  const [inner, setInner] = useState(false)
  const open = openProp ?? inner
  const setOpen = (next: boolean) => {
    setInner(next)
    onOpenChange?.(next)
  }
  useHotkeys([
    {
      keys: hotkey || '?',
      label: 'Show keyboard shortcuts',
      group: 'Everywhere',
      disabled: !hotkey,
      run: () => setOpen(true),
    },
  ])
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent data-slot="shortcut-sheet">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <ShortcutList hotkeys={hotkeys} />
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
