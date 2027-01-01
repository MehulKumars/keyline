'use client'

import { CheckIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface QuizTopic {
  /** Written as it stands inside a sentence: "where a range ends". */
  title: string
  /** The lesson that explains it. */
  lesson: { title: string; href: string; length?: string }
  /** How many questions there were about it. */
  asked: number
  missed: { question: ReactNode; yours: ReactNode; right: ReactNode; why?: ReactNode }[]
}

export interface QuizResultProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Which quiz this was. */
  quiz: string
  topics: QuizTopic[]
  /** Where to go when nothing has to be read again. */
  next?: { title: string; href: string }
  /** Another round, usually only with the missed questions. */
  onRetry?: () => void
}

const and = /* @__PURE__ */ new Intl.ListFormat('en')

/** The result of a quiz as advice: what to read again and why, then what already sits. */
export function QuizResult({ quiz, topics, next, onRetry, className, ...props }: QuizResultProps) {
  // Most missed first, because that is where reading again helps most.
  const again = topics
    .filter((t) => t.missed.length > 0)
    .sort((a, b) => b.missed.length / b.asked - a.missed.length / a.asked)
  const sits = topics.filter((t) => t.missed.length === 0)
  const asked = topics.reduce((n, t) => n + t.asked, 0)
  const right = asked - topics.reduce((n, t) => n + t.missed.length, 0)
  const start = again[0]

  return (
    <section
      data-slot="quiz-result"
      aria-label={`Result: ${quiz}`}
      className={cn('min-w-0', className)}
      {...props}
    >
      <h2 className="type-display max-w-[24ch] text-balance text-4xl">
        {start
          ? `Look again at ${and.format(again.slice(0, 2).map((t) => t.title))}.`
          : 'You know all of this. Go on.'}
      </h2>
      <p className="mt-3 text-muted-foreground tabular-nums">
        {quiz}: {right} of {asked} right.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {start ? (
          <Button nativeButton={false} render={<a href={start.lesson.href} />}>
            Read {start.lesson.title}
          </Button>
        ) : (
          next && (
            <Button nativeButton={false} render={<a href={next.href} />}>
              Next: {next.title}
            </Button>
          )
        )}
        {onRetry && start && (
          <Button variant="secondary" onClick={onRetry}>
            Try the missed ones again
          </Button>
        )}
      </div>

      {start && (
        <ol className="mt-12 grid gap-10">
          {again.map((topic) => (
            <li key={topic.title}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b pb-3">
                <h3 className="font-semibold text-lg first-letter:uppercase">{topic.title}</h3>
                <p className="text-sm">
                  <a
                    href={topic.lesson.href}
                    className="hit-area rounded-sm text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
                  >
                    {topic.lesson.title}
                  </a>
                  {topic.lesson.length && (
                    <span className="text-muted-foreground">, {topic.lesson.length}</span>
                  )}
                </p>
              </div>
              <ul className="divide-y">
                {topic.missed.map((m, i) => (
                  <li key={i} className="py-5">
                    <div className="max-w-[60ch] font-medium">{m.question}</div>
                    <dl className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
                      <dt className="text-muted-foreground">You said</dt>
                      <dd className="break-words">{m.yours}</dd>
                      <dt className="text-muted-foreground">Right is</dt>
                      <dd className="break-words font-medium text-success-text">{m.right}</dd>
                    </dl>
                    {m.why && <p className="mt-2.5 max-w-[60ch] text-pretty text-sm">{m.why}</p>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
      {start && sits.length > 0 && (
        <div className="mt-8 border-t pt-6">
          <h3 className="font-semibold">No need to repeat</h3>
          <ul className="mt-3 grid gap-2 text-sm">
            {sits.map((t) => (
              <li key={t.title} className="flex gap-2.5">
                <CheckIcon weight="bold" className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden />
                <span className="block first-letter:uppercase">
                  {t.title}
                  <span className="text-muted-foreground">
                    , {t.asked === 1 ? 'the one question' : `all ${t.asked} questions`} right
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
