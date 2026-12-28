import type { ComponentProps, ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Link } from '@/components/ui/link'
import { cn } from '@/lib/cn'

export interface ArticleHeaderProps extends Omit<ComponentProps<'header'>, 'title'> {
  title: string
  /** One or two sentences that let someone decide whether to read on. */
  summary?: ReactNode
  author?: { name: string; href?: string; src?: string }
  /** As shown, such as "14 December 2026". */
  date: string
  /** Machine readable, such as "2026-12-14". */
  dateTime: string
  /** Shown when the text changed in a way a returning reader should know about. */
  updated?: string
  /** Such as "9 minutes". */
  readingTime?: string
  topic?: { label: string; href: string }
  /** A picture or drawing at full width, under the title. */
  media?: ReactNode
  caption?: ReactNode
}

/** The facts stand in a narrow column on the right, in line with the contents list below. */
export function ArticleHeader({
  title,
  summary,
  author,
  date,
  dateTime,
  updated,
  readingTime,
  topic,
  media,
  caption,
  className,
  ...props
}: ArticleHeaderProps) {
  const facts: { name: string; value: ReactNode }[] = [
    { name: 'Published', value: <time dateTime={dateTime}>{date}</time> },
    { name: 'Updated', value: updated },
    { name: 'Takes', value: readingTime },
    { name: 'About', value: topic && <Link href={topic.href}>{topic.label}</Link> },
  ].filter((fact) => fact.value)
  return (
    <header data-slot="article-header" className={cn('grid gap-10 lg:gap-14', className)} {...props}>
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-end">
        <div>
          <h1 className="wrap-break-word type-display max-w-[18ch] text-5xl">{title}</h1>
          {summary && <p className="mt-5 max-w-[46ch] text-muted-foreground text-xl">{summary}</p>}
        </div>
        <div className="text-sm">
          {author && (
            <div className="mb-4 flex items-center gap-3">
              <Avatar name={author.name} src={author.src} size="sm" />
              {author.href ? (
                <Link href={author.href} variant="quiet" className="font-medium text-foreground">
                  {author.name}
                </Link>
              ) : (
                <span className="font-medium">{author.name}</span>
              )}
            </div>
          )}
          <dl className="flex flex-wrap gap-x-8 gap-y-3 lg:grid lg:gap-0 lg:divide-y lg:border-t">
            {facts.map(({ name, value }) => (
              <div key={name} className="lg:flex lg:justify-between lg:gap-4 lg:py-2">
                <dt className="text-muted-foreground">{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {media && (
        <figure>
          <div className="image-edge overflow-hidden rounded-xl">{media}</div>
          {caption && (
            <figcaption className="mt-3 max-w-[65ch] text-muted-foreground text-sm">{caption}</figcaption>
          )}
        </figure>
      )}
    </header>
  )
}
