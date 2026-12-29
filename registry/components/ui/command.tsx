'use client'

import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog } from '@base-ui/react/dialog'
import { ArrowLeftIcon, CaretRightIcon, CheckIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

export interface CommandEntry {
  /** Stable id. */
  value: string
  label: string
  icon?: ReactNode
  shortcut?: string
  /** Other words that should find it. */
  keywords?: string[]
  /** What it is about, in quiet text beside the label, such as the project of a task. */
  hint?: string
  /** The choice that holds now, on a page with choices. */
  checked?: boolean
  onSelect?: () => void
  /** Choosing it goes one level down, to a list of its own: "Assign to" and then the people. */
  page?: CommandPage
}

export interface CommandPage {
  groups: CommandSection[]
  /** The question this list answers: "Assign to". */
  placeholder?: string
  empty?: ReactNode
}

export interface CommandSection {
  label: string
  items: CommandEntry[]
}

export interface CommandProps {
  groups: CommandSection[]
  placeholder?: string
  /** Shown when nothing matches. Say what else to try. */
  empty?: ReactNode
  /** Above the search box: what the commands act on, such as "3 invoices". */
  context?: ReactNode
  /** Opens on this list. Back from here leads to the main one. */
  startAt?: CommandPage
  className?: string
  /** Called after an item runs. */
  onRun?: (item: CommandEntry) => void
  /** Called with every letter, to look things up elsewhere. */
  onQueryChange?: (query: string) => void
}

const matches = (item: CommandEntry, query: string) => {
  const text = [item.label, item.hint ?? '', ...(item.keywords ?? [])].join(' ').toLocaleLowerCase()
  return query
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

/** A search box over a list of actions. Type, arrow to one, press Enter. Backspace leaves a page. */
export function Command({
  groups: main,
  placeholder: question = 'Type a command or search',
  empty: nothing = 'Nothing matches. Try a shorter word.',
  context,
  startAt,
  className,
  onRun,
  onQueryChange,
}: CommandProps) {
  const [query, setText] = useState('')
  const [pages, setPages] = useState<CommandPage[]>(startAt ? [startAt] : [])
  const page = pages.at(-1)
  const groups = page?.groups ?? main
  const placeholder = page?.placeholder ?? question
  const empty = page?.empty ?? nothing
  const setQuery = (next: string) => {
    setText(next)
    onQueryChange?.(next)
  }
  const [moved, setMoved] = useState(false)
  const turnTo = (next: CommandPage[]) => {
    setMoved(true)
    setPages(next)
    setQuery('')
  }
  const back = () => turnTo(pages.slice(0, -1))
  return (
    <Autocomplete.Root
      key={pages.length}
      inline
      open
      items={groups}
      value={query}
      onValueChange={(next, details) => {
        if (details.reason !== 'item-press') setQuery(next)
      }}
      filter={matches}
      itemToStringValue={(item: CommandEntry) => item.label}
      autoHighlight="always"
      keepHighlight
    >
      <div
        data-slot="command"
        className={cn(
          '[--outer-radius:var(--radius-xl)] flex min-h-0 flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground',
          className,
        )}
      >
        {context && (
          <div data-slot="command-context" className="truncate px-4 pt-3 text-muted-foreground text-sm">
            {context}
          </div>
        )}
        <div className="flex items-center gap-2.5 border-b px-4">
          {page ? (
            <button
              type="button"
              aria-label="Back"
              onClick={back}
              className="hit-area -mx-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
          ) : (
            <MagnifyingGlassIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          )}
          <Autocomplete.Input
            // A new page is a new box, and the person goes on typing in it.
            autoFocus={moved}
            onKeyDown={(event) => {
              if (!page || query || event.key !== 'Backspace') return
              event.preventDefault()
              back()
            }}
            aria-label={placeholder}
            placeholder={placeholder}
            className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Autocomplete.Empty>
          <p className="px-4 py-8 text-center text-muted-foreground text-sm">{empty}</p>
        </Autocomplete.Empty>
        <Autocomplete.List className="max-h-80 min-h-0 scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none data-empty:p-0">
          {(group: CommandSection) => (
            <Autocomplete.Group key={group.label} items={group.items} className="not-first:mt-1.5">
              <Autocomplete.GroupLabel className="px-2.5 py-1.5 font-medium text-muted-foreground text-xs">
                {group.label}
              </Autocomplete.GroupLabel>
              <Autocomplete.Collection>
                {(item: CommandEntry) => (
                  <Autocomplete.Item
                    key={item.value}
                    value={item}
                    onClick={() => {
                      if (item.page) return turnTo([...pages, item.page])
                      setQuery('')
                      item.onSelect?.()
                      onRun?.(item)
                    }}
                    className="flex min-h-control-md cursor-default select-none items-center gap-2.5 rounded-inner-1.5 px-2.5 py-1 text-sm data-highlighted:bg-accent data-highlighted:text-accent-foreground pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
                  >
                    {item.icon}
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                      {item.hint && <span className="ml-2 text-muted-foreground">{item.hint}</span>}
                    </span>
                    {item.checked && (
                      <>
                        <span className="sr-only">, now</span>
                        <CheckIcon aria-hidden weight="bold" />
                      </>
                    )}
                    {item.shortcut && (
                      <span className="text-muted-foreground text-xs tabular-nums">{item.shortcut}</span>
                    )}
                    {item.page && <CaretRightIcon aria-hidden weight="bold" className="size-3!" />}
                  </Autocomplete.Item>
                )}
              </Autocomplete.Collection>
            </Autocomplete.Group>
          )}
        </Autocomplete.List>
      </div>
    </Autocomplete.Root>
  )
}

/** The palette over the page. Ctrl K or Cmd K opens and closes it. */
export function CommandDialog({
  open: openProp,
  onOpenChange,
  trigger,
  hotkey = 'k',
  title = 'Command palette',
  onRun,
  ...props
}: Omit<CommandProps, 'className'> & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** A visible button that opens it, so people can find it without the shortcut. */
  trigger?: Dialog.Trigger.Props['render']
  /** Letter used with Ctrl or Cmd. `false` turns the shortcut off. */
  hotkey?: string | false
  title?: string
}) {
  const [inner, setInner] = useState(false)
  const open = openProp ?? inner
  const setOpen = (next: boolean) => {
    setInner(next)
    onOpenChange?.(next)
  }

  useEffect(() => {
    if (!hotkey) return
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey
      )
        return
      if (event.key.toLowerCase() !== hotkey.toLowerCase()) return
      event.preventDefault()
      setInner(!open)
      onOpenChange?.(!open)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hotkey, open, onOpenChange])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        {/* Used many times a day, so it only fades, and very quickly. */}
        <Dialog.Backdrop className="fixed inset-0 bg-overlay transition-opacity duration-press data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 flex items-start justify-center px-3 pt-[12dvh]">
          <Dialog.Popup
            data-slot="command-dialog"
            className="flex max-h-[76dvh] w-full max-w-lg flex-col rounded-xl shadow-lg outline-none transition-opacity duration-press data-ending-style:opacity-0 data-starting-style:opacity-0"
          >
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <Command
              {...props}
              onRun={(item) => {
                setOpen(false)
                onRun?.(item)
              }}
            />
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
