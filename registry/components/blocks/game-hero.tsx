'use client'

import { PlayIcon, SpeakerHighIcon, SpeakerSlashIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react'
import { ArtToCome } from '@/components/blocks/art-to-come'
import { type PlatformLink, PlatformLinks } from '@/components/blocks/platform-links'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { cn } from '@/lib/cn'

export interface GameHeroProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  /** Your drawn title. The plain title is still read out. */
  logo?: ReactNode
  /** What you do in it and what is against you, in one sentence. */
  line: ReactNode
  /** Key art, a Loop video or a scene. Fills the window. Without it a marked stand-in is drawn. */
  media?: ReactNode
  /** The trailer opens large from a button. `media` is then its poster. */
  trailer?: { video: ReactNode; length?: string }
  platforms: PlatformLink[]
  /** Such as "Spring 2027" or "Out now". */
  release?: string
  /** Who made it. Stands small at the top left. */
  maker?: ReactNode
  /** What may be hard to see or hear, in plain words. */
  warning?: ReactNode
  /** A sound file that repeats. It never starts by itself. */
  sound?: string
  /** Use instead of `sound` when you make the sound yourself. */
  onSound?: (on: boolean) => void
  /** Keeps the section dark on a light page. */
  tone?: 'dark' | 'page'
}

/** The game fills the window. The title and the way to get it lie in the dark lower part. Silent until asked. */
export function GameHero({
  title,
  logo,
  line,
  media,
  trailer,
  platforms,
  release,
  maker,
  warning,
  sound,
  onSound,
  tone = 'dark',
  className,
  ...props
}: GameHeroProps) {
  const [on, setOn] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const report = useRef(onSound)
  useEffect(() => {
    report.current = onSound
  })
  // Leaving the page or the tab also ends the sound.
  useEffect(() => {
    if (!on) return
    const quiet = () => {
      if (!document.hidden) return
      audio.current?.pause()
      report.current?.(false)
      setOn(false)
    }
    document.addEventListener('visibilitychange', quiet)
    return () => {
      document.removeEventListener('visibilitychange', quiet)
      report.current?.(false)
    }
  }, [on])

  const flip = () => {
    const next = !on
    setOn(next)
    onSound?.(next)
    if (next) audio.current?.play().catch(() => setOn(false))
    else audio.current?.pause()
  }

  return (
    <section
      data-slot="game-hero"
      className={cn(
        'relative isolate flex min-h-svh flex-col justify-between overflow-hidden bg-background px-4 py-5 text-foreground sm:px-8 sm:py-7',
        tone === 'dark' && 'dark',
        className,
      )}
      {...props}
    >
      <div className="absolute inset-0 -z-20 *:size-full *:object-cover">
        {media ?? <ArtToCome label="Key art goes here" note="2560 by 1440, quiet in the lower half" />}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-linear-to-t from-background via-background/60 to-transparent"
      />
      <div className="flex min-h-control-md items-center justify-between gap-6">
        <div className="font-medium">{maker}</div>
        {(sound || onSound) && (
          <Button variant="secondary" aria-pressed={on} onClick={flip}>
            {on ? <SpeakerHighIcon weight="fill" /> : <SpeakerSlashIcon weight="fill" />}
            {on ? 'Sound is on' : 'Sound is off'}
          </Button>
        )}
        {/* biome-ignore lint/a11y/useMediaCaption: wind and room tone, there are no words in it */}
        {sound && <audio ref={audio} src={sound} loop preload="none" />}
      </div>
      <div className="grid items-end gap-x-14 gap-y-8 pt-[34svh] sm:pt-[38svh] lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h1 className={cn('type-display text-6xl', logo && 'sr-only')}>{title}</h1>
          {logo}
          <p className="mt-4 max-w-[34ch] text-balance text-xl">{line}</p>
          {trailer && (
            <Dialog>
              <DialogTrigger render={<Button variant="secondary" size="lg" className="mt-6" />}>
                <PlayIcon weight="fill" />
                Watch the trailer
                {trailer.length && (
                  <span className="font-normal text-muted-foreground tabular-nums">{trailer.length}</span>
                )}
              </DialogTrigger>
              <DialogContent className="max-w-[min(80rem,calc(100vw-2rem),calc((100dvh-4rem)*16/9))] overflow-hidden p-0">
                <DialogTitle className="sr-only">{title}, the trailer</DialogTitle>
                <div className="aspect-video w-full bg-muted *:size-full">{trailer.video}</div>
              </DialogContent>
            </Dialog>
          )}
        </div>
        <div className="grid gap-4 lg:max-w-md lg:justify-items-end">
          {release && <p className="font-medium text-lg">{release}</p>}
          <PlatformLinks links={platforms} className="lg:justify-end" />
          {warning && <p className="max-w-[46ch] text-muted-foreground text-sm lg:text-right">{warning}</p>}
        </div>
      </div>
    </section>
  )
}
