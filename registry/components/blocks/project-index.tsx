'use client'

import { type ComponentProps, type ReactNode, useState } from 'react'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface IndexedProject {
  name: string
  href: string
  /** What it is, in a few words. */
  line: ReactNode
  /** A year, a client or a role. */
  note?: string
  /** A picture, a Loop video or a small working piece. It fills a 4 by 3 frame. */
  media: ReactNode
}

export interface ProjectIndexProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  projects: IndexedProject[]
}

/**
 * Names set large, one per line. The picture of the one you point at or tab to stands beside the
 * list. On phones every picture sits under its own name.
 */
export function ProjectIndex({ title, projects, className, ...props }: ProjectIndexProps) {
  // Nothing fades before someone has pointed at a project, so the page never arrives half faded.
  const [pointed, setAt] = useState<number | null>(null)
  const at = pointed ?? 0
  return (
    <section
      data-slot="project-index"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)]', className)}
      {...props}
    >
      <h2 className="text-muted-foreground">{title}</h2>
      <ol className="relative mt-5 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)] max-lg:gap-12 lg:mt-3">
        {projects.map((p, i) => (
          <li key={p.href} data-active={i === at || undefined} className="group/project">
            <div
              className="relative lg:w-[56%] lg:border-b lg:py-6 lg:group-last/project:border-b-0"
              onPointerEnter={() => setAt(i)}
            >
              <h3 className="wrap-break-word type-display text-5xl transition-colors duration-quick lg:text-muted-foreground lg:group-data-active/project:text-foreground">
                <AppLink
                  href={p.href}
                  onFocus={() => setAt(i)}
                  className="rounded-sm after:absolute after:inset-0 max-lg:underline max-lg:decoration-2 max-lg:decoration-border-strong max-lg:underline-offset-[0.12em]"
                >
                  {p.name}
                </AppLink>
              </h3>
              {/* The note keeps its own column, so it stands in the same place however long the line is. */}
              <p className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6">
                <span className="max-w-[46ch]">{p.line}</span>
                {p.note && (
                  <span className="max-w-[16ch] text-right text-muted-foreground tabular-nums">{p.note}</span>
                )}
              </p>
            </div>
            <div className="max-lg:mt-4 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:right-0 lg:w-[38%] lg:pt-6">
              <div
                className={cn(
                  'image-edge aspect-[4/3] overflow-hidden rounded-xl lg:sticky lg:top-24',
                  // They lie on top of each other. A hidden one leaves the page after its fade, so a clip in it stops.
                  'lg:hidden lg:opacity-0 lg:group-data-active/project:block lg:group-data-active/project:opacity-100',
                  pointed !== null &&
                    'transition-[opacity,display] transition-discrete duration-base ease-out lg:group-data-active/project:starting:opacity-0',
                )}
              >
                {p.media}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
