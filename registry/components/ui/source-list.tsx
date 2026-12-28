'use client'

import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface Source {
  title: string
  href: string
  /** Where it is from: the site, the folder, the book. */
  from?: ReactNode
  /** The words the answer rests on. Two lines are shown. */
  quote?: string
}

export interface SourceListProps {
  sources: Source[]
  label?: string
  /** How many show before "Show all". */
  limit?: number
  className?: string
}

/** Where an answer comes from, numbered so that [1] in the text finds its line. */
export function SourceList({ sources, label = 'Sources', limit = 4, className }: SourceListProps) {
  const [all, setAll] = useState(false)
  const id = useId()
  const list = useRef<HTMLOListElement>(null)
  // "Show all" goes away when pressed, so focus moves on to the first source it revealed.
  useEffect(() => {
    if (all) list.current?.querySelectorAll('a')[limit]?.focus()
  }, [all, limit])
  if (!sources.length) return null
  // One hidden source is not worth a click.
  const cut = !all && sources.length > limit + 1
  const shown = cut ? sources.slice(0, limit) : sources
  return (
    <section data-slot="source-list" aria-labelledby={id} className={cn('w-full min-w-0 text-sm', className)}>
      <h3 id={id} className="pb-1.5 font-medium text-muted-foreground text-xs">
        {label}
      </h3>
      <ol ref={list} className="grid divide-y divide-border border-border border-y">
        {shown.map((source, i) => (
          <li
            key={`${source.href}-${i}`}
            className="group relative flex min-w-0 gap-3 px-1 py-2.5 hover:bg-muted"
          >
            <span className="w-4 shrink-0 text-right text-muted-foreground tabular-nums">{i + 1}</span>
            <div className="grid min-w-0 flex-1 gap-0.5">
              <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4">
                <a
                  href={source.href}
                  className="wrap-break-word min-w-0 rounded-xs font-medium underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                >
                  {source.title}
                </a>
                {source.from && <span className="text-muted-foreground text-xs">{source.from}</span>}
              </div>
              {source.quote && <p className="line-clamp-2 text-muted-foreground">{source.quote}</p>}
            </div>
          </li>
        ))}
      </ol>
      {cut && (
        <Button variant="ghost" size="sm" className="mt-1.5 -ml-1" onClick={() => setAll(true)}>
          Show all {sources.length}
        </Button>
      )}
    </section>
  )
}
