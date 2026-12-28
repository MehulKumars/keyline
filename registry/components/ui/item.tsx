import { useRender } from '@base-ui/react/use-render'
import { Children, type ComponentProps, isValidElement } from 'react'
import { cn } from '@/lib/cn'

/** A stack of rows with hairlines between them. The alternative to a grid of cards. */
export function ItemGroup({ className, children, ...props }: ComponentProps<'ul'>) {
  return (
    <ul data-slot="item-group" className={cn('grid w-full divide-y divide-border', className)} {...props}>
      {Children.map(children, (child) => (isValidElement(child) ? <li>{child}</li> : child))}
    </ul>
  )
}

/** One row. Pass render={<a href="…" />} when the whole row goes somewhere and has no actions. */
export function Item({ className, render, ...props }: useRender.ComponentProps<'div'>) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: {
      'data-slot': 'item',
      ...props,
      className: cn(
        'flex w-full min-w-0 items-center gap-3 py-3 text-left text-sm',
        '[a&]:-mx-2 [a&]:w-auto [a&]:rounded-md [a&]:px-2 [a&]:transition-colors [a&]:duration-quick [a&]:hover:bg-muted',
        className,
      ),
    },
  })
}

/** An avatar, icon or thumbnail at the start. */
export function ItemMedia({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="item-media"
      className={cn('flex shrink-0 items-center text-muted-foreground [&>svg]:size-5', className)}
      {...props}
    />
  )
}

export function ItemContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-content" className={cn('grid min-w-0 flex-1 gap-0.5', className)} {...props} />
}

export function ItemTitle({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="item-title" className={cn('truncate font-medium', className)} {...props} />
}

export function ItemDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="item-description"
      className={cn('line-clamp-2 text-muted-foreground', className)}
      {...props}
    />
  )
}

/** A short fact at the end: a time, a size, a price. */
export function ItemMeta({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="item-meta"
      className={cn('shrink-0 text-muted-foreground text-xs tabular-nums', className)}
      {...props}
    />
  )
}

export function ItemActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="item-actions" className={cn('flex shrink-0 items-center gap-1', className)} {...props} />
  )
}
