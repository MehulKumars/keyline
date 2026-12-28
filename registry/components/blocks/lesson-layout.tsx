'use client'

import {
  ArrowLeftIcon,
  CheckCircleIcon,
  CircleIcon,
  ListIcon,
  LockSimpleIcon,
  PlayCircleIcon,
} from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface Lesson {
  title: string
  href: string
  state: 'done' | 'current' | 'open' | 'locked'
  /** Such as "8 min". */
  length?: string
}

export interface LessonLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  course: { title: string; href: string }
  outline: { title: string; lessons: Lesson[] }[]
  title: string
  /** One sentence: what the person can do after this lesson. */
  goal?: ReactNode
  /** An exercise, notes or a playground. Stands on the right, and after the text on small screens. */
  aside?: ReactNode
  asideLabel?: string
  /** The work of this lesson is finished: its mark turns into a check and the course moves on by one. */
  complete?: boolean
  previous?: { title: string; href: string }
  next?: { title: string; href: string }
  /** Sits at the right of the top bar, such as an account menu. */
  actions?: ReactNode
}

const MARK = {
  done: { Icon: CheckCircleIcon, weight: 'fill', className: 'text-brand', say: 'Done: ' },
  current: { Icon: PlayCircleIcon, weight: 'fill', className: 'text-foreground', say: 'You are here: ' },
  open: { Icon: CircleIcon, weight: 'regular', className: 'text-border-strong', say: '' },
  locked: { Icon: LockSimpleIcon, weight: 'regular', className: 'text-muted-foreground', say: 'Locked: ' },
} as const

function Outline({ outline, complete }: Pick<LessonLayoutProps, 'outline' | 'complete'>) {
  return (
    <ol className="grid gap-6">
      {outline.map((part) => (
        <li key={part.title}>
          <p className="px-2 font-medium text-sm">{part.title}</p>
          <ol className="mt-1.5 grid gap-px">
            {part.lessons.map((lesson) => {
              const finished = complete && lesson.state === 'current'
              const { Icon, weight, className, say } = MARK[finished ? 'done' : lesson.state]
              const inner = (
                <>
                  <Icon weight={weight} aria-hidden className={cn('mt-0.5 size-4 shrink-0', className)} />
                  <span className="min-w-0 flex-1">
                    {say && <span className="sr-only">{say}</span>}
                    {lesson.title}
                  </span>
                  {lesson.length && (
                    <span className="mt-px shrink-0 text-muted-foreground text-xs tabular-nums">
                      {lesson.length}
                    </span>
                  )}
                </>
              )
              const line = 'flex items-start gap-2.5 rounded-sm px-2 py-1.5 text-sm pointer-coarse:py-3'
              return (
                <li key={lesson.href}>
                  {lesson.state === 'locked' ? (
                    <span className={cn(line, 'text-muted-foreground')}>{inner}</span>
                  ) : (
                    <AppLink
                      href={lesson.href}
                      aria-current={lesson.state === 'current' ? 'page' : undefined}
                      className={cn(
                        line,
                        'transition-colors duration-quick hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:font-medium',
                        lesson.state === 'done' && 'text-muted-foreground',
                      )}
                    >
                      {inner}
                    </AppLink>
                  )}
                </li>
              )
            })}
          </ol>
        </li>
      ))}
    </ol>
  )
}

/** A whole screen for one lesson: the course on the left, the lesson, and something to do on the right. */
export function LessonLayout({
  course,
  outline,
  title,
  goal,
  aside,
  asideLabel = 'Exercise',
  complete,
  previous,
  next,
  actions,
  children,
  className,
  ...props
}: LessonLayoutProps) {
  const lessons = outline.flatMap((p) => p.lessons)
  const done = lessons.filter((l) => l.state === 'done' || (complete && l.state === 'current')).length
  const count = `${done} of ${lessons.length} lessons done`

  return (
    <div data-slot="lesson-layout" className={cn('min-h-dvh bg-background', className)} {...props}>
      <header className="sticky top-0 z-20 border-b bg-background">
        <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
          <Sheet>
            <SheetTrigger
              render={<Button variant="ghost" size="icon" aria-label="Show all lessons" />}
              className="-ml-2 lg:hidden"
            >
              <ListIcon />
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>{course.title}</SheetTitle>
                <p className="text-muted-foreground text-sm tabular-nums">{count}</p>
              </SheetHeader>
              <SheetBody className="px-3">
                <Outline outline={outline} complete={complete} />
              </SheetBody>
            </SheetContent>
          </Sheet>
          <AppLink href={course.href} className="min-w-0 truncate rounded-sm font-semibold hover:underline">
            {course.title}
          </AppLink>
          <div className="ml-auto flex shrink-0 items-center gap-3 text-sm">
            <span className="text-muted-foreground tabular-nums max-sm:hidden">{count}</span>
            <span className="text-muted-foreground tabular-nums sm:hidden" aria-hidden>
              {done}/{lessons.length}
            </span>
            <Progress value={done} max={lessons.length} aria-label={count} className="w-16 sm:w-28" />
          </div>
          {actions}
        </div>
      </header>

      <div
        className={cn(
          'lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]',
          aside != null && 'xl:grid-cols-[17rem_minmax(0,1fr)_minmax(22rem,28rem)]',
        )}
      >
        <nav
          aria-label="Lessons"
          className="sticky top-14 h-[calc(100dvh-3.5rem)] self-start overflow-y-auto overscroll-contain border-r px-4 py-6 max-lg:hidden"
        >
          <Outline outline={outline} complete={complete} />
        </nav>

        <main className="min-w-0 px-4 py-10 sm:px-8 lg:py-14">
          <div className="mx-auto max-w-[42rem]">
            <h1 className="type-display text-4xl">{title}</h1>
            {goal && <p className="mt-3 max-w-[54ch] text-lg text-muted-foreground">{goal}</p>}
            <div className="mt-10">{children}</div>
            {aside != null && (
              <section aria-label={asideLabel} className="mt-14 border-t pt-10 xl:hidden">
                {aside}
              </section>
            )}
            {(previous || next) && (
              <nav
                aria-label="Previous and next lesson"
                className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t pt-6"
              >
                {previous ? (
                  <AppLink
                    href={previous.href}
                    className="flex items-center gap-2 rounded-sm text-muted-foreground text-sm transition-colors duration-quick hover:text-foreground"
                  >
                    <ArrowLeftIcon aria-hidden />
                    <span className="sr-only">Previous lesson: </span>
                    {previous.title}
                  </AppLink>
                ) : (
                  <span />
                )}
                {next && (
                  <Button size="lg" nativeButton={false} render={<AppLink href={next.href} />}>
                    Next: {next.title}
                  </Button>
                )}
              </nav>
            )}
          </div>
        </main>

        {aside != null && (
          <aside
            aria-label={asideLabel}
            className="sticky top-14 h-[calc(100dvh-3.5rem)] self-start overflow-y-auto overscroll-contain border-l bg-sunken px-6 py-14 max-xl:hidden"
          >
            {aside}
          </aside>
        )}
      </div>
    </div>
  )
}
