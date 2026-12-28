import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Names and values of one record: an order, a server, a profile. */
export function DescriptionList({
  className,
  layout = 'rows',
  ...props
}: ComponentProps<'dl'> & {
  /** `rows` puts each term beside its value. `grid` stacks them in columns. */
  layout?: 'rows' | 'grid'
}) {
  return (
    <dl
      data-slot="description-list"
      data-layout={layout}
      className={cn(
        'group/dl @container text-sm',
        layout === 'rows'
          ? 'divide-y divide-border'
          : 'grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-x-6 gap-y-5',
        className,
      )}
      {...props}
    />
  )
}

export function DescriptionItem({
  term,
  children,
  className,
  ...props
}: ComponentProps<'div'> & { term: ReactNode }) {
  return (
    <div
      data-slot="description-item"
      className={cn(
        'grid min-w-0 gap-1',
        'group-data-[layout=rows]/dl:py-2.5 group-data-[layout=rows]/dl:@sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] group-data-[layout=rows]/dl:@sm:gap-4',
        className,
      )}
      {...props}
    >
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="wrap-break-word min-w-0">{children}</dd>
    </div>
  )
}
