import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface FeatureGroup {
  title: string
  items: { name: string; detail: ReactNode }[]
}

export interface FeatureIndexProps {
  title: string
  intro?: ReactNode
  groups: FeatureGroup[]
  className?: string
}

export function FeatureIndex({ title, intro, groups, className }: FeatureIndexProps) {
  return (
    <section
      data-slot="feature-index"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-20 sm:px-6 sm:py-24', className)}
    >
      <h2 className="type-display max-w-[24ch] text-3xl">{title}</h2>
      {intro && <div className="mt-3 max-w-[60ch] text-muted-foreground">{intro}</div>}
      <div className="mt-10">
        {groups.map((g) => (
          <div
            key={g.title}
            className="grid gap-x-10 gap-y-4 border-t py-6 md:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <h3 className="font-semibold">{g.title}</h3>
            {/* Name and detail share a line, so the eye can run down the names. */}
            <dl className="grid content-start gap-x-10 gap-y-3 sm:grid-cols-2">
              {g.items.map((f) => (
                <div key={f.name} className="text-pretty">
                  <dt className="inline font-medium">{f.name}.</dt>{' '}
                  <dd className="inline text-muted-foreground">{f.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  )
}
