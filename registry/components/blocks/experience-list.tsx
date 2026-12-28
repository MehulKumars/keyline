import type { ComponentProps, ReactNode } from 'react'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface Experience {
  /** Such as "2023 to now". */
  period: string
  role: string
  place: string
  href?: string
  summary?: ReactNode
  /** Things you did that someone could check. Start with a verb. */
  points?: ReactNode[]
}

export interface ExperienceListProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  items: Experience[]
}

/** Jobs or studies, newest first. Years in one column, so gaps and lengths can be seen at a glance. */
export function ExperienceList({ title, items, className, ...props }: ExperienceListProps) {
  return (
    <section data-slot="experience-list" className={cn('w-full', className)} {...props}>
      <h2 className="type-display text-3xl">{title}</h2>
      <ol className="mt-6 border-t print:mt-2">
        {items.map((x) => (
          <li
            key={`${x.period}-${x.place}`}
            className="grid gap-x-8 gap-y-1 border-b py-5 last:border-b-0 sm:grid-cols-[8rem_minmax(0,1fr)] print:break-inside-avoid print:grid-cols-[7rem_minmax(0,1fr)] print:py-2.5"
          >
            <p className="text-muted-foreground tabular-nums">{x.period}</p>
            <div>
              <h3 className="font-semibold">
                {x.role}
                <span className="font-normal text-muted-foreground">
                  {', '}
                  {x.href ? (
                    <AppLink
                      href={x.href}
                      className="rounded-sm underline decoration-border-strong underline-offset-4 hover:text-foreground"
                    >
                      {x.place}
                    </AppLink>
                  ) : (
                    x.place
                  )}
                </span>
              </h3>
              {x.summary && <p className="mt-1.5 max-w-[62ch] text-muted-foreground">{x.summary}</p>}
              {x.points && (
                <ul className="mt-2 grid max-w-[62ch] list-disc gap-1 pl-[1.1em] text-muted-foreground marker:text-border-strong print:mt-1 print:gap-0">
                  {x.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
