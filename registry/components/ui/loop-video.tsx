'use client'

import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { type ComponentProps, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface LoopVideoProps
  extends Omit<ComponentProps<'video'>, 'autoPlay' | 'loop' | 'muted' | 'controls' | 'children'> {
  src: string
  /** What the clip shows. It has no sound, so this is all someone who cannot see it gets. */
  label: string
  /** A still for the time before it loads, and for people who asked for less movement. */
  poster?: string
  /** Hide the button only for clips under five seconds that sit still most of the time. */
  showButton?: boolean
}

/**
 * A silent clip that repeats. It plays only while it is on screen, waits for a press when the
 * person asked for less movement, and can always be stopped.
 */
export function LoopVideo({
  label,
  showButton = true,
  className,
  ref,
  onPlay,
  onPause,
  ...props
}: LoopVideoProps) {
  const video = useRef<HTMLVideoElement>(null)
  useImperativeHandle(ref, () => video.current as HTMLVideoElement)
  /** null until the person decides, then their choice wins. */
  const [wanted, setWanted] = useState<boolean | null>(null)
  const [seen, setSeen] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!video.current) return
    const watch = new IntersectionObserver(([e]) => setSeen(e?.isIntersecting ?? false), { threshold: 0.35 })
    watch.observe(video.current)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    const el = video.current
    if (!el) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (seen && (wanted ?? !calm)) el.play()?.catch(() => {})
    else if (!el.paused) el.pause()
  }, [seen, wanted])

  return (
    <div data-slot="loop-video" className={cn('relative size-full overflow-hidden bg-muted', className)}>
      <video
        ref={video}
        aria-label={label}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={(event) => {
          setPlaying(true)
          onPlay?.(event)
        }}
        onPause={(event) => {
          setPlaying(false)
          onPause?.(event)
        }}
        className="absolute inset-0 size-full object-cover"
        {...props}
      />
      {showButton && (
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label={playing ? 'Stop the clip' : 'Play the clip'}
          onClick={() => setWanted(!playing)}
          className="absolute right-2.5 bottom-2.5 z-10"
        >
          {playing ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
        </Button>
      )}
    </div>
  )
}
