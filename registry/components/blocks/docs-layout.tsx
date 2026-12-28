'use client'

import { ListIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import { TableOfContents, type TocItem } from '@/components/blocks/table-of-contents'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Link } from '@/components/ui/link'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface DocsPageLink {
  title: string
  href: string
}

export interface DocsLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** The mark and name of the product. */
  brand: ReactNode
  nav: { title: string; pages: DocsPageLink[] }[]
  /** The href of the page being shown. */
  current: string
  title: string
  description?: ReactNode
  toc?: TocItem[]
  /** Opens your search. Command palette listens for the Ctrl K shown on the button by itself. */
  onSearch?: () => void
  /** Links on the right of the top bar: repository, version, theme. */
  actions?: ReactNode
  previous?: DocsPageLink
  next?: DocsPageLink
  /** Where to correct a mistake on this page. */
  editHref?: string
}

function Pages({ nav, current }: Pick<DocsLayoutProps, 'nav' | 'current'>) {
  return (
    <div className="grid gap-7">
      {nav.map((section) => (
        <section key={section.title}>
          <h2 className="font-medium text-sm">{section.title}</h2>
          <ul className="mt-1.5">
            {section.pages.map((page) => (
              <li key={page.href}>
                <AppLink
                  href={page.href}
                  aria-current={page.href === current ? 'page' : undefined}
                  className="block rounded-sm py-1.5 text-muted-foreground text-sm transition-colors duration-quick hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-brand-text pointer-coarse:py-3"
                >
                  {page.title}
                </AppLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Docs: all pages on the left, one page of text, and its sections on the right. */
export function DocsLayout({
  brand,
  nav,
  current,
  title,
  description,
  toc = [],
  onSearch,
  actions,
  previous,
  next,
  editHref,
  children,
  className,
  ...props
}: DocsLayoutProps) {
  const [mac, setMac] = useState(false)
  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.userAgent))
  }, [])

  return (
    <div data-slot="docs-layout" className={cn('min-h-dvh bg-background', className)} {...props}>
      <header className="z-20 border-b bg-background lg:sticky lg:top-0">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)_auto] lg:gap-10">
          <div className="flex min-w-0 items-center gap-1">
            <Sheet>
              <SheetTrigger
                render={<Button variant="ghost" size="icon" aria-label="Show all pages" />}
                className="-ml-2 lg:hidden"
              >
                <ListIcon />
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>All pages</SheetTitle>
                </SheetHeader>
                <SheetBody>
                  <Pages nav={nav} current={current} />
                </SheetBody>
              </SheetContent>
            </Sheet>
            {brand}
          </div>
          {onSearch && (
            <Button
              variant="outline"
              onClick={onSearch}
              aria-label="Search the docs"
              className="ml-auto justify-start border-border bg-sunken font-normal text-muted-foreground max-sm:w-control-md max-sm:justify-center max-sm:border-transparent max-sm:bg-transparent max-sm:px-0 sm:w-64 lg:ml-0 lg:w-72"
            >
              <MagnifyingGlassIcon />
              <span className="max-sm:hidden">Search the docs</span>
              <Kbd className="ml-auto max-sm:hidden">{mac ? '⌘ K' : 'Ctrl K'}</Kbd>
            </Button>
          )}
          {actions && <div className="flex items-center gap-1 lg:col-start-3">{actions}</div>}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[13rem_minmax(0,1fr)_14rem]">
        <nav
          aria-label="Docs"
          className="no-scrollbar sticky top-14 max-h-[calc(100dvh-3.5rem)] self-start overflow-y-auto overscroll-contain py-10 max-lg:hidden"
        >
          <Pages nav={nav} current={current} />
        </nav>
        <main className="min-w-0 max-w-[46rem] pb-16 lg:pb-24">
          {toc.length > 0 && (
            <TableOfContents
              items={toc}
              as="menu"
              className="-mx-4 bg-background px-4 sm:-mx-6 sm:px-6 lg:top-14 lg:mx-0 lg:px-0 xl:hidden"
            />
          )}
          <h1 className="type-display pt-10 text-4xl xl:pt-12">{title}</h1>
          {description && <p className="mt-3 max-w-[56ch] text-lg text-muted-foreground">{description}</p>}
          {/* From lg to xl two bars stick to the top, 101px together. Prose keeps only 80px free. */}
          <div className="mt-8 lg:max-xl:[&_:is(h2,h3)]:scroll-mt-28!">{children}</div>
          <footer className="mt-16 grid gap-8 border-t pt-6 text-sm">
            {(previous || next) && (
              <nav
                aria-label="Previous and next page"
                className="flex flex-wrap justify-between gap-x-8 gap-y-5"
              >
                {previous && (
                  <AppLink href={previous.href} className="group rounded-sm">
                    <span className="block text-muted-foreground">Before this</span>
                    <span className="mt-0.5 block font-medium decoration-brand-line underline-offset-4 group-hover:underline">
                      {previous.title}
                    </span>
                  </AppLink>
                )}
                {next && (
                  <AppLink href={next.href} className="group ml-auto rounded-sm text-right">
                    <span className="block text-muted-foreground">After this</span>
                    <span className="mt-0.5 block font-medium decoration-brand-line underline-offset-4 group-hover:underline">
                      {next.title}
                    </span>
                  </AppLink>
                )}
              </nav>
            )}
            {editHref && (
              <p className="text-muted-foreground">
                Something wrong or missing here? <Link href={editHref}>Edit this page</Link>
              </p>
            )}
          </footer>
        </main>
        {toc.length > 0 && (
          <TableOfContents
            items={toc}
            as="list"
            className="sticky top-14 max-h-[calc(100dvh-3.5rem)] self-start overflow-y-auto py-12 max-xl:hidden"
          />
        )}
      </div>
    </div>
  )
}
