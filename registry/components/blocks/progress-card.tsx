import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface Skill {
  /** Ends the sentence "You can …": "read a file and total one column". */
  can: string
  /** The work that shows it. */
  proof?: { title: string; href: string }
  /** When it was shown, in words. */
  when?: string
}

export interface ProgressCardProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Newest first. The first one is set large. */
  skills: Skill[]
  next?: {
    /** Ends the sentence "Next, you will …". */
    will: string
    /** What stands in between, such as "3 lessons and one exercise to go". */
    left?: string
    title: string
    href: string
  }
  /** How many older ones are listed before the rest is only counted. */
  show?: number
  /** Where the full list is. */
  allHref?: string
}

/** What someone can do now, in sentences, instead of points. */
export function ProgressCard({ skills, next, show = 3, allHref, className, ...props }: ProgressCardProps) {
  const [newest, ...older] = skills
  const rest = older.length - show
  return (
    <section
      data-slot="progress-card"
      aria-label="What you can do now"
      className={cn('@container panel min-w-0 overflow-hidden rounded-xl', className)}
      {...props}
    >
      <div className="p-6 @lg:p-8">
        {newest ? (
          <>
            <h2 className="type-display max-w-[24ch] text-balance text-3xl">You can now {newest.can}.</h2>
            {newest.proof && (
              <p className="mt-3 text-sm">
                {'You showed it in '}
                <Proof {...newest.proof} />
                {newest.when && <span className="text-muted-foreground"> {newest.when}</span>}
              </p>
            )}
          </>
        ) : (
          <>
            <h2 className="type-display max-w-[24ch] text-balance text-3xl">
              What you can do will be written here.
            </h2>
            <p className="mt-3 max-w-[48ch] text-muted-foreground">
              The first line appears when you finish your first exercise.
            </p>
          </>
        )}
      </div>

      {older.length > 0 && (
        <div className="px-6 pb-6 @lg:px-8 @lg:pb-8">
          <h3 className="font-medium text-sm">You could already</h3>
          <ul className="mt-2 divide-y border-y text-sm">
            {older.slice(0, show).map((s) => (
              <li
                key={s.can}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 py-2.5"
              >
                <span className="min-w-0">{s.can}</span>
                {s.proof && <Proof {...s.proof} quiet />}
              </li>
            ))}
          </ul>
          {rest > 0 && allHref && (
            <a
              href={allHref}
              className="hit-area mt-3 inline-block rounded-sm text-muted-foreground text-sm underline underline-offset-4 hover:text-foreground"
            >
              See {rest} more
            </a>
          )}
        </div>
      )}

      {next && (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t bg-sunken px-6 py-5 @lg:px-8">
          <p className="min-w-0 max-w-[44ch] text-sm">
            Next, you will {next.will}.
            {next.left && <span className="block text-muted-foreground">{next.left}</span>}
          </p>
          <Button nativeButton={false} render={<a href={next.href} />}>
            {next.title}
          </Button>
        </div>
      )}
    </section>
  )
}

function Proof({ title, href, quiet }: { title: string; href: string; quiet?: boolean }) {
  return (
    <a
      href={href}
      className={cn(
        'hit-area rounded-sm underline underline-offset-4 hover:decoration-current',
        quiet ? 'text-muted-foreground decoration-border-strong' : 'text-brand-text decoration-brand-line',
      )}
    >
      {title}
    </a>
  )
}
