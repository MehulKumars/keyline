import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Link } from '@/components/ui/link'
import { Logo } from '@/components/ui/logo'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'
import { footer, nav, site } from '../content'
import { Mark } from './mark'

/** Two links are few enough to stand in the open on a phone too. */
function Top({ over }: { over?: boolean }) {
  const { pathname } = useLocation()
  return (
    <header
      className={cn(
        'mx-auto flex w-full items-center justify-between gap-6 px-4 py-5 sm:px-8 sm:py-7',
        over ? 'absolute inset-x-0 top-0 z-10' : 'max-w-7xl',
      )}
    >
      {over ? (
        <span className="flex min-h-11 items-center font-medium">{site.maker}</span>
      ) : (
        <AppLink
          href="/"
          aria-label={`${site.name}, front page`}
          className="flex min-h-11 items-center rounded-sm"
        >
          <Logo name={site.name} mark={<Mark />} />
        </AppLink>
      )}
      <nav aria-label="Main">
        <ul className="flex gap-5 sm:gap-7">
          {nav.map((l) => (
            <li key={l.href}>
              <AppLink
                href={l.href}
                aria-current={pathname.startsWith(l.href) ? 'page' : undefined}
                className="flex min-h-11 items-center rounded-sm font-medium decoration-2 decoration-brand-line underline-offset-8 hover:underline aria-[current=page]:text-brand-text"
              >
                {l.label}
              </AppLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export function Frame({ title, over, children }: { title?: string; over?: boolean; children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <title>{title ? `${title} | ${site.name}` : site.name}</title>
      <Top over={over} />
      <main className="flex-1">{children}</main>
      <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-12 text-sm sm:px-8">
        <p className="text-muted-foreground">{footer.note}</p>
        <ul className="flex flex-wrap gap-x-6">
          {[...nav, { label: 'Write to us', href: `mailto:${site.email}` }].map((l) => (
            <li key={l.href}>
              <Link href={l.href} variant="quiet" className="inline-block py-2">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
