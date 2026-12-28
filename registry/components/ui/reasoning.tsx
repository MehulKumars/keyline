'use client'

import { CaretRightIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useState } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/cn'

/** 8 becomes "8 seconds", 75 becomes "1 min 15 s". */
export function wordTime(seconds: number) {
  const s = Math.max(1, Math.round(seconds))
  if (s < 60) return s === 1 ? '1 second' : `${s} seconds`
  return s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`
}

export interface ReasoningProps {
  /** The thinking text. A string keeps its line breaks. */
  children: ReactNode
  /** Still going: the line counts the seconds. */
  thinking?: boolean
  /** Time taken once it is done. Without it, the time counted here is shown. */
  seconds?: number
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

/** What the assistant thought before it answered, folded to one line with the time it took. */
export function Reasoning({
  children,
  thinking = false,
  seconds,
  defaultOpen,
  open,
  onOpenChange,
  className,
}: ReasoningProps) {
  const [counted, setCounted] = useState(0)

  useEffect(() => {
    if (!thinking) return
    const start = Date.now()
    setCounted(0)
    const id = setInterval(() => setCounted(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(id)
  }, [thinking])

  const time = seconds ?? counted
  return (
    <Collapsible
      data-slot="reasoning"
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn('w-full min-w-0 text-sm', className)}
    >
      <CollapsibleTrigger className="hit-area group -ml-1.5 inline-flex min-h-control-sm items-center gap-1.5 rounded-sm px-1.5 text-muted-foreground transition-colors duration-quick hover:text-foreground">
        <CaretRightIcon
          aria-hidden
          className="size-3.5 shrink-0 transition-[rotate] duration-quick group-data-panel-open:rotate-90"
        />
        {thinking ? (
          <>
            <span className="motion-safe:animate-pulse">Thinking</span>
            {/* Hidden from screen readers, which would read every second. */}
            {time > 0 && (
              <span aria-hidden className="tabular-nums">
                {time} s
              </span>
            )}
          </>
        ) : (
          <span className="tabular-nums">
            {time > 0 ? `Thought for ${wordTime(time)}` : 'Thought briefly'}
          </span>
        )}
      </CollapsibleTrigger>
      <CollapsibleContent className="wrap-break-word ml-1.5 max-w-[65ch] whitespace-pre-wrap border-border border-l py-1 pl-4 text-muted-foreground">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}
