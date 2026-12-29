import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface Doubt {
  /** The worry in the visitor's own words. */
  worry: string
  /** The answer in one line. */
  answer: ReactNode
}

export interface ClosingActionProps {
  title: string
  /** The same button as at the top of the page, with the same words. */
  action: ReactNode
  /** What happens after the click: the next screen, how long it takes, what they need. */
  after: ReactNode
  /** Two to five reasons people wait. */
  doubts?: Doubt[]
  className?: string
}

export function ClosingAction({ title, action, after, doubts = [], className }: ClosingActionProps) {
  return (
    <section data-slot="closing-action" className={cn('w-full bg-sunken', className)}>
      <div
        className={cn(
          'mx-auto grid w-full max-w-[var(--page-width,72rem)] gap-x-16 gap-y-14 px-4 py-20 sm:px-6 sm:py-28',
          doubts.length > 0 && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]',
        )}
      >
        {/* Without doubts beside it, the action moves to the right end, so the band is used from edge to edge. */}
        <div
          className={cn(
            'grid content-start justify-items-start gap-8',
            doubts.length === 0 && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end lg:gap-16',
          )}
        >
          <h2 className="type-display max-w-[16ch] text-5xl">{title}</h2>
          <div className="grid justify-items-start gap-4">
            {action}
            <div className="max-w-[42ch] text-muted-foreground text-sm">{after}</div>
          </div>
        </div>
        {doubts.length > 0 && (
          <dl className="grid content-start gap-6 lg:pt-2">
            {doubts.map((d) => (
              <div key={d.worry} className="grid gap-1">
                <dt className="font-semibold">{d.worry}</dt>
                <dd className="text-muted-foreground">{d.answer}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  )
}
