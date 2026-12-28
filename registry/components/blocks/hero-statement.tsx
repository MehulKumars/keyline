import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface HeroStatementProps {
  /** One whole sentence, 12 to 25 words, that says exactly what the thing does. */
  statement: ReactNode
  /** What the sentence leaves out: who it is for, what it runs on, what it costs. */
  children?: ReactNode
  action?: ReactNode
  className?: string
}

export function HeroStatement({ statement, children, action, className }: HeroStatementProps) {
  return (
    <section
      data-slot="hero-statement"
      className={cn(
        'mx-auto grid w-full max-w-6xl gap-x-16 gap-y-10 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28 lg:grid-cols-[minmax(0,1fr)_22rem]',
        className,
      )}
    >
      <h1 className="type-display text-pretty text-6xl">{statement}</h1>
      {/* Ends on the last line of the sentence, so reading on is one step to the right. */}
      <div className="grid max-w-[46ch] content-end gap-7 lg:pb-2">
        {children && <div className="grid gap-3 text-muted-foreground">{children}</div>}
        {action && <div className="flex flex-wrap items-center gap-3">{action}</div>}
      </div>
    </section>
  )
}
