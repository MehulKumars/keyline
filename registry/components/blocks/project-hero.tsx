import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface ProjectHeroProps extends Omit<ComponentProps<'header'>, 'title'> {
  title: string
  /** One or two sentences: who it is for and what it changed. */
  summary: ReactNode
  /** Role, year, team, tools. Three or four are enough. */
  facts?: { name: string; value: ReactNode }[]
  /** The finished thing, large. Fills the frame. */
  media: ReactNode
  /** Links to the live thing, the code or the store. */
  actions?: ReactNode
}

/** The finished thing comes first and largest. Name and facts stand under it on one line. */
export function ProjectHero({
  title,
  summary,
  facts = [],
  media,
  actions,
  className,
  ...props
}: ProjectHeroProps) {
  return (
    <header
      data-slot="project-hero"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)]', className)}
      {...props}
    >
      <div className="image-edge aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-[2/1]">{media}</div>
      <div className="mt-8 grid gap-x-12 gap-y-6 lg:mt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <h1 className="wrap-break-word type-display text-5xl">{title}</h1>
        <div className="lg:pt-1.5">
          <p className="max-w-[48ch] text-xl">{summary}</p>
          {facts.length > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-sm">
              {facts.map((f) => (
                <div key={f.name}>
                  <dt className="text-muted-foreground">{f.name}</dt>
                  <dd className="mt-0.5 max-w-[24ch]">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {actions && <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
      </div>
    </header>
  )
}
