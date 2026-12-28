import type { ComponentProps, ReactNode } from 'react'
import { Link } from '@/components/ui/link'
import { cn } from '@/lib/cn'

export interface MissingPageProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** The address that was asked for, such as location.pathname. */
  path?: string
  /** Pages that exist. The ones spelled most like the address are offered first. */
  pages?: { label: string; href: string }[]
  /** The way out that always works. */
  home?: { label: string; href: string }
  title?: string
  /** A search field, if there is one. */
  search?: ReactNode
  /** Where to tell you about a broken link. */
  report?: ReactNode
  /** A drawing. Keep it to one. */
  media?: ReactNode
}

/** How many letters have to change to turn one word into the other. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        (row[j] as number) + 1,
        (next[j - 1] as number) + 1,
        (row[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    row = next
  }
  return row[b.length] as number
}

const last = (path: string) =>
  path
    .replace(/[?#].*$/, '')
    .split('/')
    .filter(Boolean)
    .at(-1)
    ?.toLowerCase() ?? ''

function nearest(path: string, pages: { label: string; href: string }[]) {
  const word = last(path)
  if (!word) return []
  return pages
    .map((page) => {
      const name = last(page.href)
      return { page, off: distance(word, name) / Math.max(word.length, name.length, 1) }
    })
    .filter((x) => x.off < 0.5)
    .sort((a, b) => a.off - b.off)
    .slice(0, 3)
    .map((x) => x.page)
}

/** Says which address is missing, guesses which page was meant, and leaves one way home. */
export function MissingPage({
  path,
  pages = [],
  home = { label: 'Go to the front page', href: '/' },
  title = 'There is no page here',
  search,
  report,
  media,
  className,
  ...props
}: MissingPageProps) {
  const close = path ? nearest(path, pages) : []
  const offer = close.length ? close : pages.slice(0, 4)
  return (
    <section
      data-slot="missing-page"
      className={cn(
        'mx-auto grid w-full max-w-5xl items-center gap-x-16 gap-y-10',
        media != null && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]',
        className,
      )}
      {...props}
    >
      <div>
        <h1 className="type-display text-5xl">{title}</h1>
        {path && (
          <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">
            Nothing is at <span className="wrap-anywhere font-medium text-foreground">{path}</span>. It may
            have moved, or a letter is missing.
          </p>
        )}
        {search && <div className="mt-6 max-w-md">{search}</div>}
        {offer.length > 0 && (
          <div className="mt-8">
            <p className="font-medium">{close.length ? 'Did you mean' : 'Pages people look for'}</p>
            <ul className="mt-2 grid justify-items-start">
              {offer.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="inline-block py-1.5 text-lg">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href={home.href} variant="quiet" className="text-foreground">
            {home.label}
          </Link>
          {report && <span className="text-muted-foreground">{report}</span>}
        </p>
      </div>
      {media && <div className="min-w-0 max-lg:order-first max-lg:max-w-xs">{media}</div>}
    </section>
  )
}
