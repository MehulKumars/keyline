import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

const KINDS = {
  added: 'Added',
  changed: 'Changed',
  fixed: 'Fixed',
  removed: 'Removed',
  security: 'Security',
}

export interface ChangelogEntryProps extends Omit<ComponentProps<'article'>, 'title'> {
  /** Shown as written, and used for the link to this entry. */
  version: string
  date: string
  dateTime: string
  /** What someone can do now that they could not do before. */
  title: string
  /** A paragraph or two about the main change. */
  children?: ReactNode
  /** A picture or a working piece of the new thing. */
  media?: ReactNode
  changes?: { kind: keyof typeof KINDS; items: ReactNode[] }[]
}

/** Date and version stay in view on the left while the entry is read. Stack entries in a column. */
export function ChangelogEntry({
  version,
  date,
  dateTime,
  title,
  children,
  media,
  changes = [],
  className,
  ...props
}: ChangelogEntryProps) {
  const id = `v${version.replace(/^v/, '')}`
  return (
    <article
      data-slot="changelog-entry"
      id={id}
      className={cn(
        'grid scroll-mt-8 gap-x-12 gap-y-4 border-t py-12 md:grid-cols-[10rem_minmax(0,1fr)] md:py-16',
        className,
      )}
      {...props}
    >
      <div className="flex items-baseline gap-4 self-start md:sticky md:top-8 md:block">
        <a
          href={`#${id}`}
          className="font-medium underline decoration-transparent underline-offset-4 transition-colors duration-quick hover:decoration-brand-line"
        >
          {version}
        </a>
        <time dateTime={dateTime} className="text-muted-foreground text-sm md:mt-1 md:block">
          {date}
        </time>
      </div>
      <div className="min-w-0 max-w-[44rem]">
        <h2 className="type-display text-3xl">{title}</h2>
        {children && <div className="mt-4 grid max-w-[62ch] gap-4 text-muted-foreground">{children}</div>}
        {media && <div className="image-edge mt-8 overflow-hidden rounded-xl">{media}</div>}
        {changes.length > 0 && (
          <dl className="mt-8 grid gap-6 text-sm">
            {changes.map((group) => (
              <div key={group.kind} className="grid gap-x-6 gap-y-1.5 sm:grid-cols-[6rem_minmax(0,1fr)]">
                <dt className="font-medium">{KINDS[group.kind]}</dt>
                <dd>
                  <ul className="grid gap-1.5 text-muted-foreground">
                    {group.items.map((item, i) => (
                      <li key={i} className="max-w-[60ch]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  )
}
