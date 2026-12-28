'use client'

import { CaretRightIcon, CheckIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type ComponentProps, isValidElement, type ReactNode } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export interface ToolCallProps {
  /** What it did in the person's words: "Read 3 files", "Searched the bookings". */
  title: ReactNode
  status: 'running' | 'done' | 'failed'
  /** The short fact worth seeing without opening it: a path, a count, the search words. */
  detail?: ReactNode
  /** Time taken, already worded: "1.2 s". */
  time?: string
  /** What went in. Text is shown as it is, anything else that is not an element as JSON. */
  input?: unknown
  output?: unknown
  /** Why it failed, in a sentence. Always visible, also when folded. */
  error?: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

const words = { running: 'Running', done: 'Done', failed: 'Failed' }

/** JSON where it can be: a BigInt or a loop in the data would throw. */
function written(value: unknown) {
  try {
    return JSON.stringify(value, (_, v) => (typeof v === 'bigint' ? String(v) : v), 2) ?? String(value)
  } catch {
    return String(value)
  }
}

function Payload({ name, value }: { name: string; value: unknown }) {
  if (value === undefined || value === null) return null
  return (
    <div className="grid min-w-0 gap-1">
      <p className="font-medium text-muted-foreground text-xs">{name}</p>
      {isValidElement(value) ? (
        <div className="min-w-0 text-sm">{value}</div>
      ) : (
        <pre
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
          tabIndex={0}
          className="wrap-break-word max-h-56 overflow-y-auto whitespace-pre-wrap rounded-md bg-sunken px-3 py-2 font-mono text-xs"
        >
          {typeof value === 'string' ? value : written(value)}
        </pre>
      )}
    </div>
  )
}

/** One step an agent took. Folded it is one line; opened it shows what went in and what came out. */
export function ToolCall({
  title,
  status,
  detail,
  time,
  input,
  output,
  error,
  defaultOpen,
  open,
  onOpenChange,
  className,
}: ToolCallProps) {
  const folds = input !== undefined || output !== undefined
  const line = (
    <>
      <span className="grid size-4 shrink-0 place-items-center">
        {status === 'running' ? (
          <Spinner className="size-4" />
        ) : status === 'done' ? (
          <CheckIcon aria-hidden weight="bold" className="size-4 text-success-text" />
        ) : (
          <WarningCircleIcon aria-hidden weight="bold" className="size-4 text-destructive-text" />
        )}
      </span>
      <span className="sr-only">{words[status]}:</span>
      <span className="min-w-0 truncate font-medium">{title}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{detail}</span>
      {time && <span className="shrink-0 text-muted-foreground text-xs tabular-nums">{time}</span>}
    </>
  )
  const row = 'flex min-h-control-md w-full min-w-0 items-center gap-2 px-2 py-1 text-left text-sm'
  return (
    <Collapsible
      data-slot="tool-call"
      data-status={status}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn('w-full min-w-0', className)}
    >
      {folds ? (
        <CollapsibleTrigger
          className={cn(row, 'group rounded-md transition-colors duration-quick hover:bg-accent')}
        >
          {line}
          <CaretRightIcon
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground transition-[rotate] duration-quick group-data-panel-open:rotate-90"
          />
        </CollapsibleTrigger>
      ) : (
        <div className={row}>{line}</div>
      )}
      {error && (
        <p role="alert" className="wrap-break-word pr-2 pb-1.5 pl-8 text-destructive-text text-sm">
          {error}
        </p>
      )}
      {folds && (
        <CollapsibleContent className="grid gap-3 pt-1 pr-2 pb-3 pl-8">
          <Payload name="Input" value={input} />
          <Payload name="Output" value={output} />
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}

/** Steps in the order they happened. Use it even for one step, so screen readers hear what the lines are. */
export function ToolCallList({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls
    <div
      role="group"
      aria-label="Steps taken"
      data-slot="tool-call-list"
      className={cn('grid w-full min-w-0 gap-0.5', className)}
      {...props}
    >
      {children}
    </div>
  )
}
