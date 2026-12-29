import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface SpecsProps {
  title: string
  /** A drawing or photo with the sizes on it. */
  picture?: ReactNode
  facts: { name: string; value: ReactNode }[]
  /** Something to take away: a data sheet, a drawing to download. */
  action?: ReactNode
  className?: string
}

export function Specs({ title, picture, facts, action, className }: SpecsProps) {
  return (
    <section
      data-slot="specs"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-20 sm:px-6 sm:py-24', className)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
        <h2 className="type-display text-3xl">{title}</h2>
        {action}
      </div>
      {picture && <div className="mt-8 min-w-0">{picture}</div>}
      <dl className="mt-8 gap-x-12 md:columns-2">
        {facts.map((f) => (
          <div
            key={f.name}
            className="grid break-inside-avoid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 border-b py-3"
          >
            <dt className="text-muted-foreground">{f.name}</dt>
            <dd className="font-medium">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
