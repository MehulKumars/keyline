import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface WorkStep {
  /** What the visitor does or sees, as a verb: "Paste one line". */
  title: string
  body: ReactNode
  picture: ReactNode
}

export interface HowItWorksProps {
  title: string
  steps: WorkStep[]
  className?: string
}

export function HowItWorks({ title, steps, className }: HowItWorksProps) {
  return (
    <section
      data-slot="how-it-works"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-20 sm:px-6 sm:py-24', className)}
    >
      <h2 className="type-display max-w-[22ch] text-4xl">{title}</h2>
      <ol className="mt-12 grid">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:gap-x-6 md:grid-cols-[2.5rem_minmax(0,20rem)_minmax(0,1fr)] md:gap-x-8"
          >
            {/* One line runs through all numbers, because the order matters. */}
            <div aria-hidden className="flex flex-col items-center max-md:row-span-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border-strong font-semibold">
                {i + 1}
              </span>
              <span className="w-px flex-1 bg-border-strong group-last:hidden" />
            </div>
            <div className="pt-1.5 md:pb-20 md:group-last:pb-0">
              <h3 className="font-semibold text-xl">{s.title}</h3>
              <div className="mt-2 max-w-[44ch] text-muted-foreground">{s.body}</div>
            </div>
            <div className="min-w-0 pt-5 pb-14 group-last:pb-0 md:pt-0 md:pb-20">{s.picture}</div>
          </li>
        ))}
      </ol>
    </section>
  )
}
