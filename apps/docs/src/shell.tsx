import { GithubLogoIcon, ListIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { Logo } from '@/components/ui/logo'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/cn'
import { FindPart } from './find-part'
import { Keylines, KeylinesSwitch } from './keylines'
import { partByName, repoUrl } from './lib/catalog'
import { setLook, useLook } from './lib/theme'
import { KulfiMark } from './mark'
import { PartsIndex } from './parts-index'
import { ThemeMenu } from './theme-menu'

const PLACES = [
  ['/parts', 'Parts'],
  ['/themes', 'Flavours'],
  ['/editor', 'Editor'],
  ['/guides', 'Guides'],
] as const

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
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" aria-label="Open the menu" className={className} />}
      >
        <ListIcon />
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle className="type-display">Kulfi UI</SheetTitle>
        </SheetHeader>
        <nav aria-label="Pages" className="grid border-b px-3 pb-3 md:hidden">
          {PLACES.map(([to, name]) => (
            <Link key={to} to={to} className="rounded-md px-2 py-2.5 font-medium hover:bg-accent">
              {name}
            </Link>
          ))}
        </nav>
        <PartsIndex className="min-h-0 flex-1" />
      </SheetContent>
    </Sheet>
  )
}

function Header({ sheet }: { sheet: 'phone' | 'always' }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-background">
      <div className="flex h-14 items-center gap-1 px-3 sm:px-5">
        <IndexSheet className={sheet === 'phone' ? 'lg:hidden' : undefined} />
        <Link to="/" className="type-display rounded-sm px-1 text-lg">
          <Logo mark={<KulfiMark />} name="Kulfi UI" />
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
          <FindPart />
          <KeylinesSwitch />
          <ThemeMenu />
          <ModeButton />
          <a
            href={repoUrl()}
            aria-label="Kulfi UI on GitHub"
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'max-sm:hidden')}
          >
            <GithubLogoIcon />
          </a>
        </div>
      </div>
    </header>
  )
}

/** Goes to the top on a new page, and leaves the place alone on back and forward. */
function useScrollToTop() {
  const { pathname, hash } = useLocation()
  const how = useNavigationType()
  useEffect(() => {
    // An address with a # says where to go, and the page goes there itself.
    if (how !== 'POP' && !hash) window.scrollTo(0, 0)
  }, [pathname])
}

export function Shell() {
  useScrollToTop()
  const { pathname } = useLocation()
  // Blocks and pages take the full width, so their list of parts moves into the sheet.
  const kind = partByName.get(pathname.match(/^\/parts\/([^/]+)/)?.[1] ?? '')?.kind
  const wide = kind === 'block' || kind === 'page'
  return (
    <>
      <a
        href="#main"
        className="sr-only z-30 rounded-md bg-primary px-3 py-2 text-primary-foreground text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to the content
      </a>
      <Header sheet={wide ? 'always' : 'phone'} />
      <Suspense fallback={<div className="min-h-dvh" />}>
        <Outlet />
      </Suspense>
      <Keylines />
    </>
  )
}
