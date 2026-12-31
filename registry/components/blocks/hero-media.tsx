import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Where the picture has nothing important, so words can sit there. On phones they sit on the plain page colour. */
const CALM = {
  bottom: {
    text: 'items-end',
    scrim: 'inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-background to-transparent max-md:hidden',
    plain: true,
  },
  left: {
    text: 'items-end md:items-center md:*:max-w-[min(32rem,45%)]',
    scrim:
      'inset-y-0 left-0 w-3/5 bg-linear-to-r from-background via-background/75 to-transparent max-md:hidden',
    plain: true,
  },
  top: {
    text: 'items-start',
    scrim: 'inset-x-0 top-0 h-3/5 bg-linear-to-b from-background via-background/75 to-transparent',
    plain: false,
  },
}

/** On phones the plain colour belongs to the words: it fades in just above them, however tall the screen is. */
const PLAIN =
  'max-md:relative max-md:w-full max-md:max-w-none max-md:before:absolute max-md:before:-inset-x-6 max-md:before:-top-24 max-md:before:-bottom-20 max-md:before:-z-10 max-md:before:[background:linear-gradient(transparent,var(--background)_5.5rem)]'

export interface HeroMediaProps {
  /** An image, a silent looping video or a canvas. It is stretched to cover the section. */
  media: ReactNode
  title: string
  /** One or two sentences. The picture does the rest. */
  children?: ReactNode
  action?: ReactNode
  /** Facts people look for next: date, platforms, place. */
  facts?: string[]
  calm?: keyof typeof CALM
  /** `dark` keeps this section dark on a light page. Use it for dark pictures. */
  tone?: 'page' | 'dark'
  className?: string
}

export function HeroMedia({
  media,
  title,
  children,
  action,
  facts,
  calm = 'bottom',
  tone = 'dark',
  className,
}: HeroMediaProps) {
  return (
    <section
      data-slot="hero-media"
      className={cn(
        'relative isolate flex min-h-[min(92svh,56rem)] w-full overflow-hidden bg-background text-foreground',
        tone === 'dark' && 'dark',
        className,
      )}
    >
      <div className="absolute inset-0 -z-10 *:size-full *:object-cover">{media}</div>
      <div aria-hidden className={cn('pointer-events-none absolute -z-10', CALM[calm].scrim)} />
      <div
        className={cn(
          'mx-auto flex w-full max-w-[var(--page-width,72rem)] px-4 pt-[55vw] pb-10 sm:px-6 sm:py-16 md:py-20',
          CALM[calm].text,
        )}
      >
        <div className={cn('max-w-lg', CALM[calm].plain && PLAIN)}>
          <h1 className="type-display text-6xl">{title}</h1>
          {children && <div className="mt-4 max-w-[44ch] text-lg">{children}</div>}
          {action && <div className="mt-7 flex flex-wrap items-center gap-3">{action}</div>}
          {facts && facts.length > 0 && (
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground text-sm">
              {facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
