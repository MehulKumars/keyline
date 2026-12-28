'use client'

import { CaretRightIcon, DotsThreeIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface Crumb {
  label: ReactNode
  href: string
}

const link =
  'max-w-40 truncate rounded-sm text-muted-foreground transition-colors duration-quick hover:text-foreground'

/** The path to this page. The last item is the page itself and is not a link. */
export function Breadcrumb({
  items,
  max = 4,
  className,
  ...props
}: ComponentProps<'nav'> & {
  items: Crumb[]
  /** Longer paths keep the first and the last two, and put the rest in a menu. */
  max?: number
}) {
  const hidden = items.length > Math.max(max, 3) ? items.slice(1, -2) : []
  const shown: (Crumb | 'more')[] = hidden.length ? [...items.slice(0, 1), 'more', ...items.slice(-2)] : items
  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumb" className={cn('text-sm', className)} {...props}>
      <ol className="flex min-w-0 flex-wrap items-center gap-1.5">
        {shown.map((item, index) => (
          <li key={item === 'more' ? 'more' : item.href} className="flex min-w-0 items-center gap-1.5">
            {index > 0 && <CaretRightIcon aria-hidden className="size-3 shrink-0 text-muted-foreground" />}
            {item === 'more' ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Show ${hidden.length} more levels`}
                  className="hit-area grid size-6 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground data-popup-open:bg-accent"
                >
                  <DotsThreeIcon weight="bold" className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {hidden.map((crumb) => (
                    <DropdownMenuItem key={crumb.href} render={<AppLink href={crumb.href} />}>
                      {crumb.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : index === shown.length - 1 ? (
              <span aria-current="page" className="max-w-56 truncate font-medium">
                {item.label}
              </span>
            ) : (
              <AppLink href={item.href} className={link}>
                {item.label}
              </AppLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
