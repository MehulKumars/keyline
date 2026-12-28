'use client'

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { AppLink } from '@/lib/app-link'
import { buttonVariants } from '@/lib/button-variants'
import { cn } from '@/lib/cn'

/** First, last, the current page and its neighbours. Always seven slots, so the arrows never move. */
function range(page: number, count: number): (number | 'before' | 'after')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 'after', count]
  if (page >= count - 3) return [1, 'before', count - 4, count - 3, count - 2, count - 1, count]
  return [1, 'before', page - 1, page, page + 1, 'after', count]
}

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'onChange'> {
  page: number
  count: number
  onPageChange?: (page: number) => void
  /** Give this to render real links, which search engines and new tabs need. */
  hrefFor?: (page: number) => string
}

export function Pagination({ page, count, onPageChange, hrefFor, className, ...props }: PaginationProps) {
  const item = (to: number, label: ReactNode, name: string, extra?: string) => {
    const current = to === page
    const off = to < 1 || to > count
    const classes = cn(
      buttonVariants({ variant: current ? 'outline' : 'ghost', size: 'icon' }),
      'text-sm tabular-nums',
      off && 'pointer-events-none opacity-45',
      extra,
    )
    const shared = {
      'aria-label': name,
      'aria-current': current ? ('page' as const) : undefined,
      className: classes,
      onClick: () => onPageChange?.(to),
    }
    return hrefFor && !off ? (
      <AppLink href={hrefFor(to)} {...shared}>
        {label}
      </AppLink>
    ) : (
      <button
        type="button"
        {...shared}
        // Not `disabled`: the arrow that was just pressed would drop the focus.
        aria-disabled={off || undefined}
        onClick={() => off || onPageChange?.(to)}
      >
        {label}
      </button>
    )
  }
  return (
    <nav aria-label="Pagination" data-slot="pagination" className={cn(className)} {...props}>
      <ul className="flex items-center gap-1">
        <li>{item(page - 1, <CaretLeftIcon />, 'Previous page')}</li>
        {range(page, count).map((entry) => (
          <li key={entry} className="max-sm:hidden">
            {typeof entry === 'number' ? (
              item(entry, entry, `Page ${entry}`)
            ) : (
              <span aria-hidden className="grid size-control-md place-items-center text-muted-foreground">
                …
              </span>
            )}
          </li>
        ))}
        <li className="px-3 text-sm tabular-nums sm:hidden">
          Page {page} of {count}
        </li>
        <li>{item(page + 1, <CaretRightIcon />, 'Next page')}</li>
      </ul>
    </nav>
  )
}
