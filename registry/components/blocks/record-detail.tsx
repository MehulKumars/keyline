import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface RecordFact {
  label: string
  value: ReactNode
}

export interface RecordDetailProps {
  /** Usually a PageHeader. */
  header: ReactNode
  /** The thing itself: a description, a table of lines, a document. */
  children: ReactNode
  /** Short facts that get looked up, in groups. The first group is the one people check most. */
  facts: { title?: string; items: RecordFact[] }[]
  /** Usually an ActivityFeed. */
  activity?: ReactNode
  activityTitle?: string
  className?: string
}

/**
 * One record with everything about it. The facts stay in view beside the content;
 * in a narrow place they move up, because they are what people open it for.
 */
export function RecordDetail({
  header,
  children,
  facts,
  activity,
  activityTitle = 'Activity',
  className,
}: RecordDetailProps) {
  return (
    <article data-slot="record-detail" className={cn('@container w-full', className)}>
      {header}
      <div className="grid gap-x-10 gap-y-8 pt-6 @3xl:grid-cols-[minmax(0,1fr)_17rem]">
        <aside
          aria-label="Details"
          className="grid content-start gap-6 border-b pb-6 @3xl:sticky @3xl:top-6 @3xl:order-2 @3xl:self-start @3xl:border-b-0 @3xl:border-l @3xl:pb-0 @3xl:pl-6"
        >
          {facts.map((group, i) => (
            <section key={group.title ?? i} className="grid gap-2">
              {group.title && <h2 className="font-semibold text-sm">{group.title}</h2>}
              <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
                {group.items.map((f) => (
                  <div key={f.label} className="contents">
                    <dt className="text-muted-foreground">{f.label}</dt>
                    <dd className="wrap-break-word min-w-0">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </aside>
        <div className="grid min-w-0 content-start gap-10 @3xl:order-1">
          <div className="min-w-0">{children}</div>
          {activity && (
            <section aria-label={activityTitle} className="grid gap-4">
              <h2 className="font-semibold text-base">{activityTitle}</h2>
              {activity}
            </section>
          )}
        </div>
      </div>
    </article>
  )
}
