import { CaretUpDownIcon } from '@phosphor-icons/react'
import { Suspense, use, useEffect, useMemo } from 'react'
import { Link, NavLink, useLocation, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/cn'
import { repoUrl } from '../lib/catalog'
import { type Guide, guideGroups, guides, loadGuide } from '../lib/guides'
import { titleFor } from '../lib/head'
import { useTitle } from '../lib/hooks'
import { parse } from '../lib/markdown'
import { Markdown } from '../markdown'
import NotFound from './not-found'

function Contents() {
  return (
    <nav aria-label="Guides" className="grid gap-5">
      {guideGroups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h2 className="px-2 pb-1 font-semibold text-sm">{group.title}</h2>
          <ul className="grid gap-0.5">
            {group.guides.map((g) => (
              <li key={g.slug}>
                <NavLink
                  to={`/guides/${g.slug}`}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-8 items-center rounded-sm px-2 text-sm pointer-coarse:min-h-11',
                      isActive
                        ? 'bg-brand-soft font-medium text-brand-text'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )
                  }
                >
                  {g.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}

function Text({ guide }: { guide: Guide }) {
  const source = use(loadGuide(guide))
  const blocks = useMemo(() => parse(source), [source])
  const heads = blocks.filter((b) => b.kind === 'heading').filter((b) => b.level === 2)
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash])
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-x-12 px-4 sm:px-8 xl:grid-cols-[minmax(0,1fr)_13rem]">
      <article className="min-w-0 max-w-3xl pt-10 pb-28 sm:pt-14">
        <Markdown blocks={blocks} />
        <p className="mt-16 border-t pt-5 text-muted-foreground text-sm">
          This page is the file{' '}
          <a
            href={repoUrl(guide.path)}
            className="text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
          >
            {guide.path}
          </a>{' '}
          in the repository.
        </p>
      </article>
      {heads.length > 2 && (
        <nav aria-label="On this page" className="sticky top-14 hidden self-start pt-16 text-sm xl:block">
          <ul className="grid gap-2">
            {heads.map((h) => (
              <li key={h.id}>
                <Link to={`#${h.id}`} className="text-muted-foreground hover:text-foreground">
                  {h.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}

export default function GuidePage() {
  const { slug } = useParams()
  // Without a name it is the first one.
  const guide = slug ? guides.find((g) => g.slug === slug) : guides[0]
  useTitle(guide ? titleFor.guide(guide) : titleFor.missing)
  if (!guide) return <NotFound />
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-14 hidden h-[calc(100dvh-var(--spacing)*14)] overflow-y-auto border-r px-3 py-4 lg:block">
        <Contents />
      </aside>
      <main id="main" className="min-w-0">
        {/* Closed on phones, so the text comes first. The key closes it again on the next guide. */}
        <Collapsible key={guide.slug} className="border-b px-2 py-2 lg:hidden">
          <CollapsibleTrigger
            render={
              <Button variant="ghost" className="w-full justify-between has-[>svg:last-child]:pr-2 px-2" />
            }
          >
            <span>All guides</span>
            <CaretUpDownIcon />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3 pb-2">
            <Contents />
          </CollapsibleContent>
        </Collapsible>
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Text key={guide.slug} guide={guide} />
        </Suspense>
      </main>
    </div>
  )
}
