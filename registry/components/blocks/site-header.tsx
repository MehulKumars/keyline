'use client'

import { ListIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface HeaderLink {
  label: string
  href: string
  /** The page the visitor is on. */
  current?: boolean
}

export interface SiteHeaderProps {
  logo: ReactNode
  /** Where the logo goes. */
  home?: string
  /** What the logo link is called for people who cannot see it. */
  homeLabel: string
  /** Up to about five. More belongs in the footer. */
  links: HeaderLink[]
  /** One button. It stays in the bar on phones too. */
  action?: ReactNode
  /** Smaller things such as a theme toggle. In the bar from tablet width, in the menu on phones. */
  extra?: ReactNode
  /** Stays at the top, and gets a line under it once the page has moved. */
  sticky?: boolean
  className?: string
}

export function SiteHeader({
  logo,
  home = '/',
  homeLabel,
  links,
  action,
  extra,
  sticky,
  className,
}: SiteHeaderProps) {
  const edge = useRef<HTMLDivElement>(null)
  const [moved, setMoved] = useState(false)
  const [open, setOpen] = useState(false)

  // A watched line above the bar, so nothing runs on every scroll step.
  useEffect(() => {
    if (!sticky || !edge.current) return
    const watch = new IntersectionObserver(([e]) => setMoved(e ? !e.isIntersecting : false))
    watch.observe(edge.current)
    return () => watch.disconnect()
  }, [sticky])

  return (
    <>
      <div ref={edge} aria-hidden className="-mb-px h-px" />
      <header
        data-slot="site-header"
        data-moved={moved || undefined}
        className={cn(
          'w-full border-transparent border-b bg-background',
          sticky && 'sticky top-0 z-40 transition-colors duration-quick data-moved:border-border',
          className,
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-[var(--page-width,72rem)] items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <AppLink
            href={home}
            aria-label={homeLabel}
            className="mr-auto flex min-h-11 min-w-0 items-center overflow-hidden rounded-sm"
          >
            {logo}
          </AppLink>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <AppLink
                    href={l.href}
                    aria-current={l.current ? 'page' : undefined}
                    className="flex h-control-md items-center rounded-md px-3 text-muted-foreground text-sm transition-colors duration-quick hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground"
                  >
                    {l.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </nav>
          {extra && (
            <div className={cn('flex shrink-0 items-center gap-1', links.length > 0 && 'max-sm:hidden')}>
              {extra}
            </div>
          )}
          {action && (
            <div
              className={cn(
                'flex shrink-0 items-center gap-2 md:ml-2',
                // Narrow phones: buttons go small, and a theme toggle put in here waits in the menu.
                'max-sm:[&_:is(a,button):not([aria-label])]:h-control-sm max-sm:[&_:is(a,button):not([aria-label])]:px-2.5',
                links.length > 0 && 'max-sm:[&_[data-slot=theme-toggle]]:hidden',
              )}
            >
              {action}
            </div>
          )}
          {links.length > 0 && (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={<Button variant="ghost" size="icon" aria-label="Open menu" />}
                className="-mr-2 md:hidden"
              >
                <ListIcon />
              </SheetTrigger>
              {/* From the bottom, where the thumb already is. It stays when the phone is turned while it is open. */}
              <SheetContent side="bottom">
                <SheetHeader>
                  <SheetTitle className="font-normal text-base text-muted-foreground">Menu</SheetTitle>
                </SheetHeader>
                <SheetBody>
                  <nav aria-label="Main">
                    <ul className="divide-y border-t">
                      {links.map((l) => (
                        <li key={l.href}>
                          <AppLink
                            href={l.href}
                            aria-current={l.current ? 'page' : undefined}
                            onClick={() => setOpen(false)}
                            className="block rounded-sm py-3.5 font-medium text-xl aria-[current=page]:text-brand-text"
                          >
                            {l.label}
                          </AppLink>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </SheetBody>
                {(action || extra) && (
                  <SheetFooter className="items-center *:flex-1 [&>[data-slot=theme-toggle]]:flex-none">
                    {extra}
                    {action}
                  </SheetFooter>
                )}
              </SheetContent>
            </Sheet>
          )}
        </div>
      </header>
    </>
  )
}
