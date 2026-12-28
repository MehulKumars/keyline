'use client'

import { TrashIcon, WarningIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useGamepad } from '@/hooks/use-gamepad'
import { cn } from '@/lib/cn'

export interface SaveSlot {
  id: string
  /** Leave it out for an empty slot. */
  save?: {
    /** Where the player was: "Third night, the hall". */
    place: string
    /** A picture of that moment. */
    picture?: ReactNode
    /** Time played, such as "6 h 12 min". */
    played: string
    /** When it was saved, in words the player uses: "Today, 21:40". */
    when: string
    /** Written by the game. It can be loaded, not overwritten or deleted. */
    auto?: boolean
    /** Cannot be read any more, and why. */
    broken?: string
  }
}

export interface SaveSlotsProps extends Omit<ComponentProps<'section'>, 'title' | 'onSelect'> {
  slots: SaveSlot[]
  /** Saving asks before it writes over something. Loading goes straight on. */
  mode: 'save' | 'load'
  onPick: (id: string) => void
  onDelete?: (id: string) => void
  /** Escape and the B button. */
  onClose?: () => void
  title?: ReactNode
  /** Said when loading would lose something: "You last saved 14 minutes ago." */
  note?: ReactNode
}

/** Saved games as rows with a picture. Up and down move, right reaches Delete. Nothing is lost without a question. */
export function SaveSlots({
  slots,
  mode,
  onPick,
  onDelete,
  onClose,
  title = mode === 'save' ? 'Save the game' : 'Load a game',
  note,
  className,
  ...props
}: SaveSlotsProps) {
  const root = useRef<HTMLElement>(null)
  const [ask, setAsk] = useState<{ kind: 'overwrite' | 'delete'; slot: SaveSlot } | null>(null)
  const [open, setOpen] = useState(false)
  const popup = useRef<HTMLDivElement>(null)

  const question = (kind: 'overwrite' | 'delete', slot: SaveSlot) => {
    setAsk({ kind, slot })
    setOpen(true)
  }
  const pick = (slot: SaveSlot) => {
    if (mode === 'save' && slot.save) question('overwrite', slot)
    else onPick(slot.id)
  }
  const answer = () => {
    if (!ask) return
    setOpen(false)
    if (ask.kind === 'delete') onDelete?.(ask.slot.id)
    else onPick(ask.slot.id)
  }

  /** Back to the row that was asked about, also when its Delete button is gone. */
  const home = () => {
    const rows = [...(root.current?.querySelectorAll('li') ?? [])]
    const row = rows[slots.findIndex((s) => s.id === ask?.slot.id)]
    const free = 'button:not(:disabled)'
    return (row?.querySelector<HTMLElement>(free) ?? root.current?.querySelector<HTMLElement>(free)) || true
  }

  /** Rows are up and down; inside a row, the save and its Delete are left and right. */
  const walk = (dx: number, dy: number) => {
    const rows = [...(root.current?.querySelectorAll('li') ?? [])].map((li) => [
      ...li.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
    ])
    const usable = rows.filter((r) => r.length)
    const y = usable.findIndex((r) => r.includes(document.activeElement as HTMLButtonElement))
    if (y < 0) return usable[0]?.[0]?.focus()
    const x = usable[y]?.indexOf(document.activeElement as HTMLButtonElement) ?? 0
    const row = usable[(y + dy + usable.length) % usable.length] ?? []
    row[Math.min(row.length - 1, Math.max(0, dy ? 0 : x + dx))]?.focus()
  }
  useGamepad((button) => {
    if (open) {
      const both = [...(popup.current?.querySelectorAll('button') ?? [])]
      const at = both.indexOf(document.activeElement as HTMLButtonElement)
      if (button === 'back') setOpen(false)
      else if (button === 'confirm') both[at]?.click()
      else if (button !== 'menu') both[(at + 1) % both.length]?.focus()
      return
    }
    if (button === 'up') walk(0, -1)
    else if (button === 'down') walk(0, 1)
    else if (button === 'left') walk(-1, 0)
    else if (button === 'right') walk(1, 0)
    else if (button === 'back') onClose?.()
    else if (button === 'confirm' && root.current?.contains(document.activeElement))
      (document.activeElement as HTMLElement).click()
  })
  const key = (e: KeyboardEvent) => {
    if (open) return
    const steps: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }
    const step = steps[e.key]
    if (step) walk(...step)
    else if (e.key === 'Escape' && onClose) onClose()
    else return
    e.preventDefault()
  }

  return (
    <section
      ref={root}
      data-slot="save-slots"
      aria-label={typeof title === 'string' ? title : 'Saved games'}
      onKeyDown={key}
      className={cn('w-full max-w-2xl text-foreground', className)}
      {...props}
    >
      <h2 className="type-display text-4xl">{title}</h2>
      {note && <p className="mt-2 text-muted-foreground">{note}</p>}
      <ul className="mt-6 grid gap-2">
        {slots.map((slot, i) => {
          const { save } = slot
          const off = mode === 'save' ? save?.auto : !save || Boolean(save.broken)
          const removable = onDelete && save && !save.auto
          return (
            <li key={slot.id} className="flex items-stretch gap-1">
              <Button
                variant="ghost"
                disabled={off}
                onClick={() => pick(slot)}
                className={cn(
                  'relative h-auto min-w-0 flex-1 justify-start gap-4 whitespace-normal rounded-none bg-background/70 p-2 text-left font-normal text-base hover:bg-accent active:scale-100 [&_svg]:size-full',
                  'before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-brand before:opacity-0 hover:before:opacity-100 focus-visible:before:opacity-100',
                  'disabled:opacity-100 data-disabled:opacity-100',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'relative ml-1 grid aspect-video w-24 shrink-0 place-items-center overflow-hidden bg-muted sm:w-36',
                    !save && 'border border-border-strong border-dashed bg-transparent',
                    save?.broken && 'text-warning-text',
                  )}
                >
                  {save?.broken ? (
                    <WarningIcon weight="bold" className="size-5!" />
                  ) : (
                    <span className="absolute inset-0">{save?.picture}</span>
                  )}
                </span>
                {save ? (
                  <span className="grid min-w-0 flex-1 gap-0.5 sm:grid-cols-[1fr_auto] sm:gap-x-6">
                    <span className="wrap-anywhere font-semibold">{save.place}</span>
                    <span className="text-sm tabular-nums sm:text-right">{save.played}</span>
                    <span className="text-muted-foreground text-sm sm:col-span-2">
                      {save.broken ?? `${save.when}${save.auto ? ', saved by the game' : ''}`}
                    </span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    Slot {i + 1} is empty
                    {mode === 'save' && <span className="block text-foreground">Save here</span>}
                  </span>
                )}
              </Button>
              {onDelete && (
                <span className="grid w-control-lg shrink-0 place-items-center">
                  {removable && (
                    <Button
                      variant="ghost"
                      size="icon-lg"
                      aria-label={`Delete ${save.place}`}
                      onClick={() => question('delete', slot)}
                      className="text-muted-foreground hover:text-destructive-text"
                    >
                      <TrashIcon />
                    </Button>
                  )}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent ref={popup} finalFocus={home}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {ask?.kind === 'delete' ? 'Delete this save?' : 'Save over this one?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {ask?.slot.save?.place}, {ask?.slot.save?.played} played, from {ask?.slot.save?.when}. It cannot
              be brought back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="secondary" />}>Keep it</AlertDialogClose>
            <Button variant="destructive" onClick={answer}>
              {ask?.kind === 'delete' ? 'Delete' : 'Save over it'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
