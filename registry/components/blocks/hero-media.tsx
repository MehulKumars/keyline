import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Where the picture has nothing important, so words can sit there. On phones they sit on the plain page colour. */
const CALM = {
  bottom: {
    text: 'items-end',
    scrim: 'max-md:from-75% inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-background to-transparent',
  },
  left: {
    text: 'items-end md:items-center md:*:max-w-[min(32rem,45%)]',
    scrim:
      'max-md:from-75% inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-background to-transparent md:inset-y-0 md:right-auto md:h-full md:w-3/5 md:via-background/75 md:bg-linear-to-r',
  },
  top: {
    text: 'items-start',
    scrim: 'inset-x-0 top-0 h-3/5 bg-linear-to-b from-background via-background/75 to-transparent',
  },
}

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
          'mx-auto flex w-full max-w-6xl px-4 pt-[55vw] pb-10 sm:px-6 sm:py-16 md:py-20',
          CALM[calm].text,
        )}
      >
        <div className="max-w-lg">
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
