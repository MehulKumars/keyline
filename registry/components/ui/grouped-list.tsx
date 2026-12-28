'use client'

import { useRender } from '@base-ui/react/use-render'
import { CaretRightIcon, type Icon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useId } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/cn'

/** Rows that belong together, with a heading above and a note below that explains them. */
export function GroupedList({
  className,
  title,
  note,
  loading,
  children,
  ...props
}: Omit<ComponentProps<'section'>, 'title'> & {
  title?: ReactNode
  /** What the switches above really do. Shown under the group. */
  note?: ReactNode
  /** How many rows to hold a place for while the values are read. */
  loading?: number
}) {
  const id = useId()
  return (
    <section
      data-slot="grouped-list"
      aria-labelledby={title ? id : undefined}
      aria-busy={loading ? true : undefined}
      className={cn('grid min-w-0 gap-2', className)}
      {...props}
    >
      {title && (
        <h2 id={id} className="px-4 font-semibold text-sm">
          {title}
        </h2>
      )}
      <ul className="panel divide-y divide-border overflow-hidden">
        {loading
          ? Array.from({ length: loading }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity
              <li key={i} className="flex min-h-13 items-center justify-between px-4">
                <Skeleton className={cn('h-4', i % 2 ? 'w-24' : 'w-36')} />
                <Skeleton className="h-4 w-12" />
              </li>
            ))
          : children}
      </ul>
      {note && <p className="text-pretty px-4 text-muted-foreground text-sm">{note}</p>}
    </section>
  )
}

const row =
  'flex min-h-13 w-full items-center gap-3 px-4 py-2.5 text-left text-base -outline-offset-2 [button&]:transition-colors [button&]:duration-quick [button&]:hover:bg-accent [a&]:transition-colors [a&]:duration-quick [a&]:hover:bg-accent disabled:opacity-45'

interface RowProps {
  icon?: Icon
  description?: ReactNode
  /** The value as it is now, on the right: "21°". */
  value?: ReactNode
  className?: string
  children: ReactNode
}

function RowText({ icon: Glyph, description, value, children }: RowProps) {
  return (
    <>
      {Glyph && <Glyph aria-hidden className="size-5 shrink-0 opacity-70" />}
      {/* The name keeps at least half of the row, however long the value is. */}
      <span className="grid min-w-1/2 flex-1">
        <span className="text-pretty break-words">{children}</span>
        {description && <span className="text-pretty text-muted-foreground text-sm">{description}</span>}
      </span>
      {value !== undefined && (
        <span className="min-w-0 truncate text-muted-foreground tabular-nums">{value}</span>
      )}
    </>
  )
}

/** A row that shows a value. With `onClick` or `render={<a href="…" />}` it goes somewhere and gets a chevron. */
export function GroupedListItem({
  icon,
  description,
  value,
  className,
  children,
  render,
  onClick,
  chevron = true,
  destructive,
  pending,
  disabled,
}: RowProps & {
  render?: useRender.RenderProp
  onClick?: () => void
  /** Turn it off when pressing does something here and opens no other screen. */
  chevron?: boolean
  destructive?: boolean
  /** Shows a spinner and ignores presses until it is done. */
  pending?: boolean
  disabled?: boolean
}) {
  const goes = Boolean(render || onClick)
  const item = useRender({
    defaultTagName: onClick ? 'button' : 'div',
    render,
    props: {
      'data-slot': 'grouped-list-item',
      ...(onClick && !render && { type: 'button', disabled: disabled || pending }),
      onClick,
      className: cn(row, destructive && 'text-destructive-text', className),
      children: (
        <>
          <RowText icon={icon} description={description} value={value}>
            {children}
          </RowText>
          {pending ? (
            <Spinner className="shrink-0" />
          ) : (
            goes &&
            chevron && (
              <CaretRightIcon aria-hidden weight="bold" className="size-4 shrink-0 text-muted-foreground" />
            )
          )}
        </>
      ),
    } as ComponentProps<'button'>,
  })
  return <li>{item}</li>
}

/** A row with a switch. The whole row is the target, not only the switch. */
export function GroupedListSwitch({
  icon,
  description,
  className,
  children,
  ...props
}: Omit<RowProps, 'value'> & Omit<ComponentProps<typeof Switch>, 'children' | 'className'>) {
  return (
    <li>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: the switch inside is the control */}
      <label data-slot="grouped-list-switch" className={cn(row, 'has-data-disabled:opacity-45', className)}>
        <RowText icon={icon} description={description}>
          {children}
        </RowText>
        <Switch {...props} />
      </label>
    </li>
  )
}
