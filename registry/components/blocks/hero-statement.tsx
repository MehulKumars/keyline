import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface HeroStatementProps {
  /** One whole sentence, 12 to 25 words, that says exactly what the thing does. */
  statement: ReactNode
  /** What the sentence leaves out: who it is for, what it runs on, what it costs. */
  children?: ReactNode
  action?: ReactNode
  /**
   * One thing out of the sentence, standing on the line below it: a drawing, a single object, a live
   * value. The line becomes its ground. Leave it out when nothing in the sentence can stand there.
   */
  standing?: ReactNode
  className?: string
}

export function HeroStatement({ statement, children, action, standing, className }: HeroStatementProps) {
  return (
    <section
      data-slot="hero-statement"
      className={cn(
        'mx-auto w-full max-w-[var(--page-width,72rem)] px-4 pt-16 pb-20 sm:px-6 sm:pb-28',
        standing ? 'sm:pt-20' : 'sm:pt-28 lg:pt-36',
        className,
      )}
    >
      {/* The sentence has the whole width to itself. Nothing beside it, so nothing competes. */}
      <h1 className="type-display max-w-[34ch] text-6xl">{statement}</h1>
      {standing && <div className="mt-10 flex items-end justify-end">{standing}</div>}
      {(children || action || standing) && (
        <div
          className={cn(
            'grid gap-x-16 gap-y-8 border-current/25 border-t pt-6 lg:grid-cols-[minmax(0,1fr)_auto]',
            !standing && 'mt-12 sm:mt-20',
          )}
        >
          {children && (
            <div className="grid content-start gap-x-12 gap-y-3 text-muted-foreground *:max-w-[46ch] md:auto-cols-fr md:grid-flow-col lg:pt-2.5">
              {children}
            </div>
          )}
          {action && <div className="flex flex-wrap items-center gap-3 self-start">{action}</div>}
        </div>
      )}
    </section>
  )
}
