'use client'

import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import {
  ArrowsInIcon,
  ArrowsOutIcon,
  CaretDownIcon,
  ClosedCaptioningIcon,
  PauseIcon,
  PlayIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
} from '@phosphor-icons/react'
import {
  type ComponentProps,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/cn'

/** 75 becomes "1:15", 3675 becomes "1:01:15". */
export function clock(seconds: number) {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  const two = (n: number) => String(n).padStart(2, '0')
  const minutes = Math.floor(s / 60)
  return minutes < 60
    ? `${minutes}:${two(s % 60)}`
    : `${Math.floor(minutes / 60)}:${two(minutes % 60)}:${two(s % 60)}`
}

/** Jump in time. The time under the pointer shows above the line. Used by video and audio. */
export function Scrubber({
  time,
  length,
  onSeek,
  label = 'Position',
  className,
}: {
  time: number
  length: number
  onSeek: (time: number) => void
  label?: string
  className?: string
}) {
  /** Where the pointer is, 0 to 1. */
  const [at, setAt] = useState<number | null>(null)
  return (
    <SliderPrimitive.Root
      data-slot="scrubber"
      min={0}
      max={Math.max(length, 0.1)}
      step={0.1}
      largeStep={10}
      value={Math.min(time, Math.max(length, 0.1))}
      onValueChange={(next) => onSeek(next)}
      disabled={!length}
      className={cn('group/scrub min-w-0 flex-1', className)}
    >
      <SliderPrimitive.Control
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          setAt(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)))
        }}
        onPointerLeave={() => setAt(null)}
        className="relative flex h-6 w-full touch-none select-none items-center pointer-coarse:h-11"
      >
        <SliderPrimitive.Track className="h-1 w-full rounded-full bg-secondary-hover">
          <SliderPrimitive.Indicator className="rounded-full bg-active" />
          <SliderPrimitive.Thumb
            getAriaLabel={() => label}
            getAriaValueText={(_, value) => `${clock(value)} of ${clock(length)}`}
            className="size-3 rounded-full bg-active transition-[scale] duration-press has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-2 group-hover/scrub:scale-125"
          />
        </SliderPrimitive.Track>
        {at !== null && length > 0 && (
          <span
            aria-hidden
            style={{ left: `clamp(1.25rem, ${at * 100}%, calc(100% - 1.25rem))` }}
            className="pointer-events-none absolute bottom-full -translate-x-1/2 rounded-sm bg-foreground px-1.5 py-0.5 font-medium text-background text-xs tabular-nums"
          >
            {clock(at * length)}
          </span>
        )}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

/** The speed menu video and audio share. */
export function SpeedMenu({
  speed,
  speeds = [0.75, 1, 1.25, 1.5, 2],
  onSpeedChange,
  container,
}: {
  speed: number
  speeds?: number[]
  onSpeedChange: (speed: number) => void
  /** The element that fills the screen, while one does. */
  container?: RefObject<HTMLElement | null>
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" aria-label={`Speed, now ${speed} times`} className="gap-1 px-2" />
        }
      >
        <span className="tabular-nums">{speed}×</span>
        <CaretDownIcon className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={container} className="min-w-28">
        <DropdownMenuRadioGroup value={speed} onValueChange={onSpeedChange}>
          {speeds.map((n) => (
            <DropdownMenuRadioItem key={n} value={n} closeOnClick className="tabular-nums">
              {n}×
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export interface VideoCaptions {
  /** A WebVTT file. */
  src: string
  /** Language code, such as "en". */
  lang: string
  label: string
}

export interface VideoPlayerProps
  extends Omit<ComponentProps<'video'>, 'controls' | 'autoPlay' | 'children' | 'title'> {
  src: string
  /** Name of the film, read by screen readers. */
  title: string
  captions?: VideoCaptions
  /** Shape of the picture, so the page does not jump when it loads. */
  ratio?: string
}

/**
 * A video with our own controls under the picture, so they never cover it and need no contrast tricks.
 * Keys: Space or K plays, arrows jump and change volume, M mutes, C captions, F full screen.
 */
export function VideoPlayer({
  title,
  captions,
  ratio = '16 / 9',
  className,
  ref,
  ...props
}: VideoPlayerProps) {
  const frame = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  useImperativeHandle(ref, () => video.current as HTMLVideoElement)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [words, setWords] = useState(false)
  const [full, setFull] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])

  // The file can be known before React listens, when the page came from the server.
  useEffect(() => {
    if (video.current?.duration) setLength(video.current.duration)
  }, [])

  useEffect(() => {
    const track = video.current?.textTracks?.[0]
    if (track) track.mode = words ? 'showing' : 'hidden'
  }, [words])

  const toggle = () => {
    const el = video.current
    if (!el) return
    if (el.paused) el.play()?.catch(() => {})
    else el.pause()
  }
  const seek = (to: number) => {
    if (!video.current) return
    video.current.currentTime = Math.min(Math.max(0, to), length)
    setTime(video.current.currentTime)
  }
  const louder = (to: number) => {
    if (!video.current) return
    video.current.volume = Math.min(1, Math.max(0, to))
    video.current.muted = to <= 0
  }
  const mute = () => {
    if (video.current) video.current.muted = !video.current.muted
  }
  const fill = () => {
    const el = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (document.fullscreenElement) document.exitFullscreen()
    else if (frame.current?.requestFullscreen) frame.current.requestFullscreen().catch(() => {})
    // iPhones only let the video itself fill the screen.
    else el?.webkitEnterFullscreen?.()
  }

  const keys = (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
    const target = event.target as HTMLElement
    // Keys pressed in the open speed menu arrive here too, through React. They belong to the menu.
    if (!event.currentTarget.contains(target) || target.closest('[role=menu]')) return
    const onSlider = target.matches('input')
    const actions: Record<string, () => void> = {
      k: toggle,
      m: mute,
      f: fill,
      ...(captions && { c: () => setWords(!words) }),
      ...(!target.closest('button') && { ' ': toggle }),
      ...(!onSlider && {
        ArrowLeft: () => seek(time - 5),
        ArrowRight: () => seek(time + 5),
        ArrowUp: () => louder(volume + 0.1),
        ArrowDown: () => louder(volume - 0.1),
      }),
    }
    const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  const silent = muted || volume === 0
  return (
    <figure
      ref={frame}
      data-slot="video-player"
      aria-label={title}
      onKeyDown={keys}
      className={cn('panel flex w-full min-w-0 flex-col overflow-hidden', full && 'rounded-none', className)}
    >
      <div
        style={full ? undefined : { aspectRatio: ratio }}
        className={cn(
          'relative min-h-0 bg-black' /* design-ok: the bars beside a film are black in every theme */,
          full && 'flex-1',
        )}
      >
        <video
          ref={video}
          aria-label={title}
          playsInline
          preload="metadata"
          tabIndex={0}
          {...props}
          onClick={(event) => {
            props.onClick?.(event)
            if (!event.defaultPrevented) toggle()
          }}
          onPlay={(event) => {
            props.onPlay?.(event)
            setPlaying(true)
          }}
          onPause={(event) => {
            props.onPause?.(event)
            setPlaying(false)
          }}
          onTimeUpdate={(event) => {
            props.onTimeUpdate?.(event)
            setTime(event.currentTarget.currentTime)
          }}
          onDurationChange={(event) => {
            props.onDurationChange?.(event)
            setLength(event.currentTarget.duration)
          }}
          onVolumeChange={(event) => {
            props.onVolumeChange?.(event)
            setVolume(event.currentTarget.volume)
            setMuted(event.currentTarget.muted)
          }}
          onError={(event) => {
            props.onError?.(event)
            setFailed(true)
          }}
          className="absolute inset-0 size-full cursor-pointer object-contain -outline-offset-2"
        >
          {captions && (
            <track kind="captions" src={captions.src} srcLang={captions.lang} label={captions.label} />
          )}
        </video>
        {failed && (
          <p
            role="alert"
            className="absolute inset-0 grid place-items-center bg-sunken p-6 text-center text-foreground text-sm"
          >
            This video could not be loaded. Reload the page to try again.
          </p>
        )}
      </div>
      <figcaption className="flex items-center gap-0.5 p-1.5">
        <Button variant="ghost" size="icon" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
          {playing ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
        </Button>
        <span className="shrink-0 px-1.5 text-muted-foreground text-xs tabular-nums">
          <span className="text-foreground">{clock(time)}</span>
          <span className="max-sm:sr-only"> / {clock(length)}</span>
        </span>
        <Scrubber time={time} length={length} onSeek={seek} className="mx-2" />
        <Button variant="ghost" size="icon" aria-label={silent ? 'Sound on' : 'Mute'} onClick={mute}>
          {silent ? <SpeakerSlashIcon /> : <SpeakerHighIcon />}
        </Button>
        {/* Phones set the volume with their own keys, and iOS ignores ours. */}
        <Slider
          thumbLabels={['Volume']}
          min={0}
          max={100}
          step={5}
          value={silent ? 0 : Math.round(volume * 100)}
          onValueChange={(next) => louder(Number(next) / 100)}
          formatValue={(n) => `${n}%`}
          className="mr-2 w-20 shrink-0 max-sm:hidden pointer-coarse:hidden"
        />
        {captions && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Captions"
            aria-pressed={words}
            className="aria-pressed:bg-accent aria-pressed:text-brand-text"
            onClick={() => setWords(!words)}
          >
            <ClosedCaptioningIcon weight={words ? 'fill' : 'regular'} />
          </Button>
        )}
        <SpeedMenu
          speed={speed}
          // In full screen the browser shows only the frame, so the menu has to open inside it.
          container={full ? frame : undefined}
          onSpeedChange={(next) => {
            setSpeed(next)
            if (video.current) video.current.playbackRate = next
          }}
        />
        <Button
          variant="ghost"
          size="icon"
          aria-label={full ? 'Leave full screen' : 'Full screen'}
          onClick={fill}
        >
          {full ? <ArrowsInIcon /> : <ArrowsOutIcon />}
        </Button>
      </figcaption>
    </figure>
  )
}
