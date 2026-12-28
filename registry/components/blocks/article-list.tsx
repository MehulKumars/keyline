import type { ComponentProps, ReactNode } from 'react'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface ArticleListPost {
  title: string
  href: string
  summary?: ReactNode
  date: string
  /** Machine readable date, such as 2027-03-14. Leave it out for a post that has none yet. */
  dateTime?: string
  readingTime?: string
  topic?: string
}

export interface ArticleListProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  /** h1 when the list is the whole page. */
  titleAs?: 'h1' | 'h2'
  description?: ReactNode
  /** One post worth starting with. Leave it out and the list stands alone. */
  featured?: ArticleListPost & { media?: ReactNode }
  posts: ArticleListPost[]
  /** A link to all posts, or a feed. */
  action?: ReactNode
}

function When({ post }: { post: ArticleListPost }) {
  return (
    <time
      dateTime={post.dateTime || undefined}
      className="whitespace-nowrap text-muted-foreground text-sm tabular-nums"
    >
      {post.date}
    </time>
  )
}

const cover =
  'after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring'

/** Dates on the left, titles in one straight column. The featured post is the only one with a picture. */
export function ArticleList({
  title,
  titleAs: Title = 'h2',
  description,
  featured,
  posts,
  action,
  className,
  ...props
}: ArticleListProps) {
  const Post = Title === 'h1' ? 'h2' : 'h3'
  return (
    <section data-slot="article-list" className={cn('mx-auto w-full max-w-5xl', className)} {...props}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <Title className={cn('type-display', Title === 'h1' ? 'text-4xl' : 'text-3xl')}>{title}</Title>
          {description && <p className="mt-3 max-w-[52ch] text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>

      {featured && (
        <article className="group relative mt-10 grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10">
          {featured.media && (
            <div className="image-edge aspect-[16/10] overflow-hidden rounded-xl *:size-full">
              {featured.media}
            </div>
          )}
          <div className={cn('self-center', !featured.media && 'md:col-span-2')}>
            <Post className="type-display text-3xl decoration-brand-line underline-offset-[0.14em] group-hover:underline">
              <AppLink href={featured.href} className={cover}>
                {featured.title}
              </AppLink>
            </Post>
            {featured.summary && (
              <p className="mt-3 max-w-[52ch] text-muted-foreground">{featured.summary}</p>
            )}
            <p className="mt-5 flex flex-wrap gap-x-5 text-muted-foreground text-sm">
              <When post={featured} />
              {featured.readingTime && <span>{featured.readingTime}</span>}
            </p>
          </div>
        </article>
      )}

      <ol className="mt-10 divide-y border-y">
        {posts.map((post) => (
          <li key={post.href}>
            <article className="group relative grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-baseline">
              <When post={post} />
              <div className="max-sm:order-first">
                <Post className="font-semibold text-lg decoration-brand-line underline-offset-4 group-hover:underline">
                  <AppLink href={post.href} className={cover}>
                    {post.title}
                  </AppLink>
                </Post>
                {post.summary && (
                  <p className="mt-1 max-w-[62ch] text-muted-foreground text-sm">{post.summary}</p>
                )}
              </div>
              {post.topic && (
                <span className="text-muted-foreground text-sm max-sm:hidden">{post.topic}</span>
              )}
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}
