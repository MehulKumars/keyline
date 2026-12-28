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
        'mx-auto w-full max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-28 sm:pb-28 lg:pt-36',
        className,
      )}
    >
      {/* The sentence has the whole width to itself. Nothing beside it, so nothing competes. */}
      <h1 className="type-display max-w-[34ch] text-pretty text-6xl">{statement}</h1>
      {(children || action) && (
        <div className="mt-12 grid gap-x-16 gap-y-8 border-current/25 border-t pt-6 sm:mt-20 lg:grid-cols-[minmax(0,1fr)_auto]">
          {children && (
            <div className="grid content-start gap-x-12 gap-y-3 text-muted-foreground *:max-w-[46ch] md:grid-flow-col md:auto-cols-fr">
              {children}
            </div>
          )}
          {action && <div className="flex flex-wrap items-center gap-3 self-start">{action}</div>}
        </div>
      )}
    </section>
  )
}
