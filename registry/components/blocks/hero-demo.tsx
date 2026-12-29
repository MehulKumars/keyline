import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface HeroDemoProps {
  /** One line that says what the thing is. */
  title: string
  /** The product itself, small and working. Not a picture of it. */
  children: ReactNode
  /** What the visitor just did, in a sentence, and what they get if they go on. */
  detail?: ReactNode
  /** One button. It sits at the bottom right, where the eye ends after using the demo. */
  action: ReactNode
  className?: string
}

export function HeroDemo({ title, children, detail, action, className }: HeroDemoProps) {
  return (
    <section
      data-slot="hero-demo"
      className={cn(
        'mx-auto flex w-full max-w-[var(--page-width,72rem)] flex-col px-4 pt-6 pb-10 sm:px-6 sm:pt-10 sm:pb-14',
        className,
      )}
    >
      <h1 className="type-display text-4xl">{title}</h1>
      <div className="mt-6 min-w-0 flex-1 sm:mt-8">{children}</div>
      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
        {detail && <div className="max-w-[54ch] text-pretty text-muted-foreground">{detail}</div>}
        <div className="grid shrink-0 sm:ml-auto">{action}</div>
      </div>
    </section>
  )
}
