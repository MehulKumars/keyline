import type { ComponentProps, ReactNode } from 'react'
import { Compare } from '@/components/motion/compare'
import { cn } from '@/lib/cn'

export interface CaseSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  /** What went wrong for whom, before. */
  problem: ReactNode
  /** What you chose, and what you gave up for it. */
  decision: ReactNode
  /** What is different now. Leave numbers out unless they were measured. */
  result: ReactNode
  /** Two pictures of the same thing with a line to drag between them. */
  compare?: {
    before: ReactNode
    after: ReactNode
    beforeLabel?: string
    afterLabel?: string
    /** Where the line starts, 0 to 100. Low shows more of the after picture. */
    defaultValue?: number
  }
  /** One picture, when there is nothing to compare. */
  media?: ReactNode
  caption?: ReactNode
  /** Which side the picture is on. Alternate only if there are more than two sections. */
  side?: 'left' | 'right'
}

/** One decision, told as a problem, a choice and what came of it, beside the picture that shows it. */
export function CaseSection({
  title,
  problem,
  decision,
  result,
  compare,
  media,
  caption,
  side = 'right',
  className,
  ...props
}: CaseSectionProps) {
  const steps = [
    { name: 'The problem', text: problem },
    { name: 'The decision', text: decision },
    { name: 'The result', text: result },
  ]
  return (
    <section
      data-slot="case-section"
      className={cn(
        'mx-auto grid w-full max-w-[var(--page-width,72rem)] items-start gap-x-14 gap-y-8',
        side === 'right'
          ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
          : 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]',
        className,
      )}
      {...props}
    >
      <div className={cn(side === 'left' && 'lg:order-last')}>
        <h2 className="type-display text-3xl">{title}</h2>
        <dl className="mt-6 grid gap-5">
          {steps.map((s) => (
            <div key={s.name} className="max-w-[52ch]">
              <dt className="font-semibold text-sm">{s.name}</dt>
              <dd className="mt-1 text-muted-foreground">{s.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      {(compare || media) && (
        <figure className="min-w-0 lg:sticky lg:top-20">
          {compare ? (
            <Compare {...compare} className="image-edge" />
          ) : (
            <div className="image-edge overflow-hidden rounded-xl">{media}</div>
          )}
          {caption && (
            <figcaption className="mt-3 max-w-[60ch] text-muted-foreground text-sm">{caption}</figcaption>
          )}
        </figure>
      )}
    </section>
  )
}
