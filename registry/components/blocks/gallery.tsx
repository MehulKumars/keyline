'use client'

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { cn } from '@/lib/cn'

/** Give the best picture the most room. Two or three sizes in one gallery are enough. */
const SIZE = {
  small: '',
  wide: 'col-span-2',
  tall: 'row-span-2',
  large: 'col-span-2 row-span-2',
}

export interface GalleryPicture {
  title: string
  note?: string
  /** An img, video or svg. In the grid it is cropped, in the window it is shown whole. */
  picture: ReactNode
  /** For the window, when it is not the same: a larger file, or an svg that is not cropped. */
  large?: ReactNode
  size?: keyof typeof SIZE
}

export interface GalleryProps {
  title?: string
  pictures: GalleryPicture[]
  className?: string
}

export function Gallery({ title, pictures, className }: GalleryProps) {
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const now = pictures[at]
  const move = (by: number) => setAt((at + by + pictures.length) % pictures.length)

  return (
    <section
      data-slot="gallery"
      aria-label={title ? undefined : 'Pictures'}
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-16 sm:px-6 sm:py-20', className)}
    >
      {title && <h2 className="type-display mb-8 text-3xl">{title}</h2>}
      <Dialog open={open} onOpenChange={setOpen}>
        <ul className="grid auto-rows-[calc((100vw-2.5rem)/2)] grid-flow-dense grid-cols-2 gap-2 md:auto-rows-[min(23vw,16.5rem)] md:grid-cols-4 md:gap-3">
          {pictures.map((p, i) => (
            <li key={p.title} className={cn('min-w-0', SIZE[p.size ?? 'small'])}>
              <DialogTrigger
                aria-label={`Open ${p.title}`}
                onClick={() => setAt(i)}
                className="image-edge block size-full cursor-zoom-in overflow-hidden rounded-lg bg-muted *:size-full *:object-cover"
              >
                {p.picture}
              </DialogTrigger>
            </li>
          ))}
        </ul>
        {now && (
          <DialogContent
            className="max-w-5xl gap-0 overflow-hidden p-0"
            showClose={false}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') move(1)
              else if (e.key === 'ArrowLeft') move(-1)
            }}
          >
            <div className="aspect-4/3 bg-muted *:size-full *:object-contain sm:aspect-auto sm:h-[min(68dvh,42rem)]">
              {now.large ?? now.picture}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 pl-5">
              <div aria-live="polite" className="min-w-0 flex-1 basis-60">
                <DialogTitle className="text-base">{now.title}</DialogTitle>
                {now.note && <DialogDescription>{now.note}</DialogDescription>}
              </div>
              <div className="flex items-center gap-1">
                <span className="mr-2 text-muted-foreground text-sm">
                  {at + 1} of {pictures.length}
                </span>
                <Button variant="ghost" size="icon" aria-label="Previous picture" onClick={() => move(-1)}>
                  <CaretLeftIcon />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Next picture" onClick={() => move(1)}>
                  <CaretRightIcon />
                </Button>
                <Button variant="secondary" className="ml-2" onClick={() => setOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
