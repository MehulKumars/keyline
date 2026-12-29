'use client'

import { type CSSProperties, Fragment, type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface StoryPart {
  title: string
  body: ReactNode
  /** The feature at this moment of the story. */
  picture: ReactNode
}

export interface FeatureStoryProps {
  title: string
  intro?: ReactNode
  /** Three to five moments of one feature, in the order they happen. */
  parts: StoryPart[]
  className?: string
}

/**
 * On wide screens the picture stays in place and changes with the paragraph in the middle of the
 * screen. On phones, and before scripts run, every picture simply follows its own paragraph.
 */
export function FeatureStory({ title, intro, parts, className }: FeatureStoryProps) {
  const list = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  // Nothing fades until the reader has scrolled, so the first paint does not flicker.
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    if (!list.current) return
    setLive(true)
    const watch = new IntersectionObserver(
      (seen) => {
        const now = seen.find((e) => e.isIntersecting)?.target as HTMLElement | undefined
        if (now) setActive(Number(now.dataset.part))
      },
      { rootMargin: '-49% 0px -49% 0px' },
    )
    for (const el of list.current.querySelectorAll('[data-part]')) watch.observe(el)
    return () => watch.disconnect()
  }, [])

  return (
    <section
      data-slot="feature-story"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-24 sm:px-6 sm:py-32', className)}
    >
      <h2 className="type-display max-w-[20ch] text-4xl">{title}</h2>
      {intro && <div className="mt-4 max-w-[56ch] text-lg text-muted-foreground">{intro}</div>}
      <div
        ref={list}
        className="mt-12 grid gap-x-16 [--tall:min(70svh,34rem)] lg:mt-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      >
        {parts.map((p, i) => (
          <Fragment key={p.title}>
            <div
              data-part={i}
              style={{ '--row': i + 1 } as CSSProperties}
              className="grid content-center gap-3 pt-14 first:pt-0 lg:min-h-(--tall) lg:py-10 lg:[grid-area:var(--row)/1]"
            >
              <h3 className="font-semibold text-xl">{p.title}</h3>
              <div className="grid max-w-[46ch] gap-3 text-muted-foreground">{p.body}</div>
            </div>
            <div
              style={{ '--row': live ? `1 / 2 / span ${parts.length}` : `${i + 1} / 2` } as CSSProperties}
              className={cn(
                'mt-6 grid min-w-0 items-center self-start lg:mt-0 lg:h-(--tall) lg:[grid-area:var(--row)]',
                live && 'lg:sticky lg:top-[calc(50svh-var(--tall)/2)]',
                active !== null && 'transition-[opacity,visibility] duration-panel ease-out',
                live && i !== (active ?? 0) && 'lg:invisible lg:opacity-0',
              )}
            >
              <div className="min-w-0">{p.picture}</div>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  )
}
