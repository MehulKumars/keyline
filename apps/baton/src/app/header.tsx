import { StarIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'
import { toggleKept, useData } from '../data/store'
import { Tip } from './bits'

/** The line at the top of every page: where this is, its views, and what can be done with it. */
export function Header({
  title,
  icon,
  keep,
  tabs,
  children,
}: {
  title: ReactNode
  icon?: ReactNode
  /** Path and name for the star. */
  keep?: { path: string; label: string }
  tabs?: { label: string; href: string; active: boolean; count?: number }[]
  children?: ReactNode
}) {
  const data = useData()
  const kept = keep && data.kept.some((k) => k.path === keep.path)
  return (
    <header className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b px-3 py-1.5 sm:px-4">
      <SidebarTrigger className="-ml-1 md:hidden" />
      <h1 className="flex min-w-0 items-center gap-2 font-semibold text-sm [&_svg]:size-4 [&_svg]:shrink-0">
        {icon && (
          <span aria-hidden className="text-muted-foreground">
            {icon}
          </span>
        )}
        <span className="truncate">{title}</span>
      </h1>
      {keep && (
        <Tip text={kept ? 'Take out of the sidebar' : 'Keep in the sidebar'}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Keep in the sidebar"
            aria-pressed={kept}
            className="-ml-2 text-muted-foreground"
            onClick={() => toggleKept(keep.path, keep.label)}
          >
            <StarIcon weight={kept ? 'fill' : 'regular'} className={kept ? 'text-foreground' : undefined} />
          </Button>
        </Tip>
      )}
      {tabs && (
        <nav
          aria-label="Views of this page"
          className="no-scrollbar flex min-w-0 gap-0.5 overflow-x-auto max-sm:order-last max-sm:w-full"
        >
          {tabs.map((tab) => (
            <AppLink
              key={tab.href}
              href={tab.href}
              aria-current={tab.active ? 'page' : undefined}
              className={cn(
                'flex h-control-sm shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-muted-foreground text-sm -outline-offset-2 transition-colors duration-quick hover:text-foreground pointer-coarse:h-11',
                tab.active && 'bg-accent font-medium text-foreground',
              )}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="text-muted-foreground tabular-nums">{tab.count}</span>
              )}
            </AppLink>
          ))}
        </nav>
      )}
      <div className="ml-auto flex items-center gap-1">{children}</div>
    </header>
  )
}
