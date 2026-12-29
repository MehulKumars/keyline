import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { type Chapter, type ChapterId, chapterById } from '../lib/chapters'

/** A strong rule starts every chapter, the way a printed catalogue does it. */
export function ChapterHead({
  id,
  title,
  count,
  children,
}: {
  id: string
  title: string
  count?: number
  children: ReactNode
}) {
  return (
    <header className="mx-4 grid gap-x-10 gap-y-4 border-foreground border-t-2 pt-5 pb-12 sm:mx-6 lg:grid-cols-[1fr_minmax(0,46ch)] lg:items-end">
      <h2 id={`${id}-title`} className="type-display flex items-baseline gap-4 text-4xl sm:text-5xl">
        {title}
        {count !== undefined && (
          <span className="font-normal font-sans text-muted-foreground text-xl tabular-nums">{count}</span>
        )}
      </h2>
      <div className="text-pretty text-muted-foreground">{children}</div>
    </header>
  )
}

export function ChapterSection({
  id,
  children,
  className,
}: {
  id: ChapterId
  children: ReactNode
  className?: string
}) {
  const chapter: Chapter = chapterById(id)
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn('scroll-mt-25 [contain-intrinsic-size:auto_90rem] [content-visibility:auto]', className)}
    >
      <ChapterHead id={id} title={chapter.title} count={chapter.count}>
        <p>{chapter.line}</p>
        <Link
          to={`/parts#${chapter.more}`}
          className="hit-area mt-1 block w-fit text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-current"
        >
          Read what each one is for
        </Link>
      </ChapterHead>
      {children}
    </section>
  )
}
