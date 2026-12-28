'use client'

import { DotsThreeIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/cn'

export interface PageAction {
  label: string
  icon?: ReactNode
  onClick?: () => void
  /** Goes to the end of the menu, in red, and never becomes a button. */
  destructive?: boolean
  disabled?: boolean
}

export interface PageHeaderProps {
  title: ReactNode
  /** A Badge with the state of the thing. */
  badge?: ReactNode
  /** One line of facts under the title. */
  meta?: ReactNode
  /** What people come here to do. Always a visible button. */
  primary?: PageAction
  /** Most used first. The first two are buttons when there is room, the rest go in a menu. */
  actions?: PageAction[]
  /** Tabs that belong to the page. They sit on the bottom line. */
  tabs?: ReactNode
  as?: 'h1' | 'h2'
  className?: string
}

function More({ actions, className }: { actions: PageAction[]; className?: string }) {
  if (!actions.length) return null
  const calm = actions.filter((a) => !a.destructive)
  const risky = actions.filter((a) => a.destructive)
  const item = (a: PageAction) => (
    <DropdownMenuItem
      key={a.label}
      onClick={a.onClick}
      disabled={a.disabled}
      variant={a.destructive ? 'destructive' : undefined}
    >
      {a.icon}
      {a.label}
    </DropdownMenuItem>
  )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="icon" aria-label="More actions" className={className} />}
      >
        <DotsThreeIcon weight="bold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {calm.map(item)}
        {calm.length > 0 && risky.length > 0 && <DropdownMenuSeparator />}
        {risky.map(item)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Says where you are and holds what you can do here. Measures its own width, not the window's. */
export function PageHeader({
  title,
  badge,
  meta,
  primary,
  actions = [],
  tabs,
  as: Title = 'h1',
  className,
}: PageHeaderProps) {
  const buttons = actions.filter((a) => !a.destructive).slice(0, 2)
  const rest = actions.filter((a) => !buttons.includes(a))
  return (
    <header data-slot="page-header" className={cn('@container w-full', tabs && 'border-b', className)}>
      <div className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-1', tabs && 'pb-3')}>
        <div className="flex min-h-control-md min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
          <Title className="wrap-break-word min-w-0 font-semibold text-xl">{title}</Title>
          {badge}
        </div>
        {meta && (
          <div className="col-span-2 row-start-2 text-muted-foreground text-sm @2xl:col-span-1">{meta}</div>
        )}
        <div className="col-start-2 row-start-1 flex shrink-0 items-center gap-2 @2xl:row-span-2">
          <More actions={actions} className="@2xl:hidden" />
          <More actions={rest} className="hidden @2xl:inline-flex" />
          {buttons.map((a) => (
            <Button
              key={a.label}
              variant="outline"
              onClick={a.onClick}
              disabled={a.disabled}
              className="hidden @2xl:inline-flex"
            >
              {a.icon}
              {a.label}
            </Button>
          ))}
          {primary && (
            <Button onClick={primary.onClick} disabled={primary.disabled}>
              {primary.icon}
              {primary.label}
            </Button>
          )}
        </div>
      </div>
      {tabs && <div className="-mb-px">{tabs}</div>}
    </header>
  )
}
