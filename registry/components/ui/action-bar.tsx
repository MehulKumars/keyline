'use client'

import { XIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export interface BarAction {
  id: string
  /** One or two words, a verb first. */
  label: string
  icon: ReactNode
  onClick: () => void
  disabled?: boolean
}

export interface ActionBarProps {
  /** How many are selected. The bar is there while this is above zero. */
  count: number
  /** Clears the selection. Escape calls it too. */
  onClear: () => void
  /** Four at most. Put what cannot be undone last. */
  actions: BarAction[]
  /** How many could be selected. With `onSelectAll` it offers the rest. */
  total?: number
  onSelectAll?: () => void
  /** What is happening right now, such as "Printing 3 labels". Replaces the actions. */
  busy?: string
  /**
   * `sticky` stays at the bottom of the list it stands under.
   * `fixed` stays at the bottom of the window.
   */
  position?: 'sticky' | 'fixed'
  className?: string
}

/** What can be done with the selected rows. It comes when something is selected and goes with Escape. */
export function ActionBar({
  count,
  onClear,
  actions,
  total,
  onSelectAll,
  busy,
  position = 'sticky',
  className,
}: ActionBarProps) {
  const open = count > 0
  // Keeps the last number while the bar leaves, so it never says "0 selected".
  const [last, setLast] = useState(count)
  if (open && last !== count) setLast(count)

  const clear = useRef(onClear)
  useEffect(() => {
    clear.current = onClear
  })
  const working = Boolean(busy)
  useEffect(() => {
    if (!open || working) return
    const onKey = (event: KeyboardEvent) => {
      // A menu or a dialog on top takes Escape first.
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const over = ['[role=dialog]', '[role=alertdialog]', '[role=menu]', '[data-side] [role=listbox]'].map(
        (one) => `${one}:not([data-hotkeys=on])`,
      )
      if (document.querySelector(over.join())) return
      clear.current()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, working])

  return (
    <div
      data-slot="action-bar"
      className={cn(
        'pointer-events-none z-30 flex justify-center',
        position === 'sticky' ? 'sticky bottom-4' : 'fixed inset-x-4 bottom-4',
        className,
      )}
    >
      <section
        aria-label="Selection"
        inert={!open}
        data-open={open || undefined}
        className={cn(
          'pointer-events-auto flex w-full items-center gap-x-1 rounded-xl bg-foreground p-1.5 text-background text-sm shadow-lg sm:w-auto',
          'max-sm:flex-wrap',
          'translate-y-2 opacity-0 transition-[opacity,translate] duration-press ease-out motion-reduce:translate-y-0',
          'data-open:translate-y-0 data-open:opacity-100 data-open:duration-base',
        )}
      >
        <p role="status" className="px-2.5 font-medium tabular-nums">
          {open || last ? `${last} selected` : ''}
        </p>
        {onSelectAll && total !== undefined && total > last && !busy && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onSelectAll}
            className="text-background underline decoration-background/40 underline-offset-4 hover:bg-background/12"
          >
            Select all {total}
          </Button>
        )}
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Clear selection"
          aria-keyshortcuts="Escape"
          disabled={working}
          onClick={onClear}
          className="text-background hover:bg-background/12 max-sm:ml-auto sm:order-last"
        >
          <XIcon weight="bold" />
        </Button>
        {busy ? (
          <p role="status" className="flex h-control-sm items-center gap-2 px-3 max-sm:h-14 max-sm:w-full">
            <Spinner className="size-4" /> {busy}
          </p>
        ) : (
          <div className="flex gap-1 max-sm:w-full max-sm:border-background/20 max-sm:border-t max-sm:pt-1 sm:mx-1 sm:border-background/20 sm:border-x sm:px-2">
            {actions.map((action) => (
              <Button
                key={action.id}
                size="sm"
                variant="ghost"
                disabled={action.disabled}
                onClick={action.onClick}
                className="text-background hover:bg-background/12 max-sm:h-14 max-sm:min-w-0 max-sm:flex-1 max-sm:flex-col max-sm:gap-1 max-sm:rounded-md max-sm:px-1 max-sm:text-xs max-sm:[&_svg]:size-5"
              >
                {action.icon}
                <span className="truncate">{action.label}</span>
              </Button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
