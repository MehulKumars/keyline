'use client'

import { CaretLeftIcon, CaretRightIcon, PlayIcon, XIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useRef, useState } from 'react'
import { ArtToCome } from '@/components/blocks/art-to-come'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/cn'

export interface StripItem {
  /** What is to be seen. Shown under the large picture, and read out for the small one. */
  label: string
  /** The small version, for a clip its poster. Fills a 16 by 9 frame. Without it a marked stand-in is drawn. */
  media?: ReactNode
  /** The large version, if it is another file: a video with controls, a bigger picture. */
  large?: ReactNode
  kind?: 'picture' | 'clip'
  /** How long a clip is, such as "1:24". Its label then stands on the poster, as for a trailer. */
  length?: string
}

export interface MediaStripProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  items: StripItem[]
}

/** Screenshots and clips in one row that runs off the edge. A press opens them large, arrows go on. */
export function MediaStrip({ title, items, className, ...props }: MediaStripProps) {
  const [at, setAt] = useState<number | null>(null)
  const last = useRef(0)
  if (at !== null) last.current = at
  // Only what is there can be opened large.
  const ready = items.filter((item) => item.media || item.large)
  const shown = ready[at ?? last.current]
  const go = (by: number) => setAt((i) => ((i ?? 0) + by + ready.length) % ready.length)

  return (
    <section data-slot="media-strip" aria-label={title} className={cn('w-full', className)} {...props}>
      <ul className="no-scrollbar flex snap-x snap-proximity gap-4 overflow-x-auto px-(--edge,1rem) py-1 [scroll-padding-inline:var(--edge,1rem)]">
        {items.map((item, i) => (
          <li
            key={item.label}
            className="image-edge relative aspect-video w-[min(82vw,38rem)] shrink-0 snap-start overflow-hidden rounded-xl bg-muted"
          >
            {item.media ?? <ArtToCome seed={i + 1} />}
            {(!item.media || item.length) && (
              <p className="dark pointer-events-none absolute inset-x-px bottom-px flex items-baseline gap-3 rounded-b-xl bg-linear-to-t from-background/85 to-transparent px-4 pt-12 pb-3.5 text-foreground text-sm">
                <span className="min-w-0 flex-1 font-medium">{item.label}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {item.media ? item.length : item.kind === 'clip' ? 'Clip to come' : 'Picture to come'}
                </span>
              </p>
            )}
            {(item.media || item.large) && (
              <Button
                variant="ghost"
                aria-label={`${item.kind === 'clip' ? 'Play' : 'Enlarge'}: ${item.label}`}
                onClick={() => setAt(ready.indexOf(item))}
                className="absolute inset-0 h-full w-full rounded-xl -outline-offset-2 hover:bg-foreground/5 active:scale-100"
              >
                {item.kind === 'clip' && (
                  <span className="grid size-14 place-items-center rounded-full bg-background text-foreground [&_svg]:size-6">
                    <PlayIcon weight="fill" />
                  </span>
                )}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Dialog open={at !== null} onOpenChange={(open) => !open && setAt(null)}>
        <DialogContent
          showClose={false}
          className="max-w-[min(80rem,calc(100vw-2rem),calc((100dvh-9rem)*16/9))] gap-0 overflow-hidden p-0"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1)
            if (e.key === 'ArrowLeft') go(-1)
          }}
        >
          <div className="aspect-video w-full overflow-hidden bg-muted">{shown?.large ?? shown?.media}</div>
          <div className="flex items-center gap-2 py-2 pr-2 pl-5">
            <DialogTitle className="sr-only">{title}</DialogTitle>
            <DialogDescription className="min-w-0 flex-1 text-foreground" aria-live="polite">
              {shown?.label}
            </DialogDescription>
            <span className="px-2 text-muted-foreground text-sm">
              {(at ?? last.current) + 1} of {ready.length}
            </span>
            <Button variant="ghost" size="icon" aria-label="Previous" onClick={() => go(-1)}>
              <CaretLeftIcon />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Next" onClick={() => go(1)}>
              <CaretRightIcon />
            </Button>
            <DialogClose render={<Button variant="ghost" size="icon" aria-label="Close" />}>
              <XIcon />
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
