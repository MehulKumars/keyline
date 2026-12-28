import { Dialog } from '@base-ui/react/dialog'
import { GithubLogoIcon, ListIcon, MoonIcon, SunIcon, XIcon } from '@phosphor-icons/react'
import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { repoUrl } from './lib/catalog'
import { setLook, useLook } from './lib/theme'
import { PartsIndex } from './parts-index'
import { ThemeMenu } from './theme-menu'

const PLACES = [['/parts', 'Parts']] as const

function ModeButton() {
  const { mode } = useLook()
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={mode === 'dark' ? 'Use light mode' : 'Use dark mode'}
      onClick={() => setLook({ mode: mode === 'dark' ? 'light' : 'dark' })}
    >
      {mode === 'dark' ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}

/** Everything in one sheet: the pages, then the parts. Used on phones and beside full-width stages. */
function IndexSheet({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  // A new page is the reason to close.
  useEffect(() => setOpen(false), [pathname])
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={<Button variant="ghost" size="icon" aria-label="Open the menu" className={className} />}
      >
        <ListIcon />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-overlay transition-opacity duration-panel ease-out data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            'fixed inset-y-0 left-0 flex w-80 max-w-[calc(100vw-3rem)] flex-col bg-popover text-popover-foreground shadow-lg outline-none',
            'transition-transform duration-drawer ease-drawer data-ending-style:-translate-x-full data-starting-style:-translate-x-full',
            'motion-reduce:transition-opacity motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0',
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between pr-2 pl-5">
            <Dialog.Title className="type-display text-lg">Keyline</Dialog.Title>
            <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close the menu" />}>
              <XIcon />
            </Dialog.Close>
          </div>
          <nav aria-label="Pages" className="grid border-b px-3 pb-3 md:hidden">
            {PLACES.map(([to, name]) => (
              <Link key={to} to={to} className="rounded-md px-2 py-2.5 font-medium hover:bg-accent">
                {name}
              </Link>
            ))}
          </nav>
          <PartsIndex className="min-h-0 flex-1" />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Header({ sheet }: { sheet: 'phone' | 'always' }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-background">
      <div className="flex h-14 items-center gap-1 px-3 sm:px-5">
        <IndexSheet className={sheet === 'phone' ? 'lg:hidden' : undefined} />
        <Link to="/" className="type-display rounded-sm px-1 text-lg">
          Keyline
        </Link>
        <nav aria-label="Pages" className="ml-6 hidden items-center gap-1 md:flex">
          {PLACES.map(([to, name]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-2.5 py-1.5 text-sm transition-colors duration-quick',
                  isActive ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
                )
              }
            >
              {name}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeMenu />
          <ModeButton />
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            aria-label="Keyline on GitHub"
            className="max-sm:hidden"
            render={<a href={repoUrl()} />}
          >
            <GithubLogoIcon />
          </Button>
        </div>
      </div>
    </header>
  )
}

/** Goes to the top on a new page, and leaves the place alone on back and forward. */
function useScrollToTop() {
  const { pathname } = useLocation()
  const how = useNavigationType()
  useEffect(() => {
    if (how !== 'POP') window.scrollTo(0, 0)
  }, [pathname])
}

export function Shell() {
  useScrollToTop()
  const { pathname } = useLocation()
  return (
    <>
      <a
        href="#main"
        className="sr-only z-30 rounded-md bg-primary px-3 py-2 text-primary-foreground text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to the content
      </a>
      <Header sheet={pathname.startsWith('/parts') ? 'phone' : 'always'} />
      <Suspense fallback={<div className="min-h-dvh" />}>
        <Outlet />
      </Suspense>
    </>
  )
}
