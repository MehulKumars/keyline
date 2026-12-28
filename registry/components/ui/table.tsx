import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * A real table that scrolls inside its own box, so the page never scrolls sideways.
 * Give `containerClassName` a max height (such as max-h-80) and the header stays put.
 */
export function Table({
  className,
  containerClassName,
  ...props
}: ComponentProps<'table'> & { containerClassName?: string }) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        // The sticky header hides rows under it, so it needs the colour of what the table lies on.
        'relative w-full min-w-0 overflow-auto',
        '[--surface:var(--background)] in-[.panel]:[--surface:var(--panel)] in-[.bg-popover]:[--surface:var(--popover)]',
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        className={cn('w-full border-separate border-spacing-0 text-sm', className)}
        {...props}
      />
    </div>
  )
}

export function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('caption-bottom px-3 pt-3 text-left text-muted-foreground text-xs', className)}
      {...props}
    />
  )
}

export function TableHeader(props: ComponentProps<'thead'>) {
  return <thead data-slot="table-header" {...props} />
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return (
    <tbody data-slot="table-body" className={cn('[&>tr:last-child>*]:border-b-0', className)} {...props} />
  )
}

export function TableFooter({ className, ...props }: ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        'font-medium [&_td]:border-t [&_td]:border-b-0 [&_th]:border-t [&_th]:border-b-0',
        className,
      )}
      {...props}
    />
  )
}

export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn('group/row [tbody>&]:hover:*:bg-muted aria-selected:*:bg-brand-soft', className)}
      {...props}
    />
  )
}

type Numeric = {
  /** Right aligned with figures of equal width, so amounts line up. */
  numeric?: boolean
}

export function TableHead({ className, numeric, scope = 'col', ...props }: ComponentProps<'th'> & Numeric) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(
        'h-10 whitespace-nowrap border-border border-b px-3 text-left align-middle font-medium text-muted-foreground',
        scope === 'col' && 'sticky top-0 z-10 bg-(--surface)',
        numeric && 'text-right tabular-nums',
        className,
      )}
      {...props}
    />
  )
}

export function TableCell({ className, numeric, ...props }: ComponentProps<'td'> & Numeric) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'h-12 border-border border-b px-3 py-2 align-middle',
        numeric && 'whitespace-nowrap text-right tabular-nums',
        className,
      )}
      {...props}
    />
  )
}
