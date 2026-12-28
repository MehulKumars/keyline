'use client'

import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { clock, SpeedMenu } from '@/components/ui/video-player'
import { cn } from '@/lib/cn'

/** Boils a decoded sound down to `count` loudness values from 0 to 1. Run it once and store the result. */
export function peaksFrom(sound: AudioBuffer, count = 96) {
  const samples = sound.getChannelData(0)
  const step = Math.max(1, Math.floor(samples.length / count))
  const peaks = Array.from({ length: count }, (_, i) => {
    let most = 0
    for (let j = i * step; j < Math.min(samples.length, (i + 1) * step); j++)
      most = Math.max(most, Math.abs(samples[j] ?? 0))
    return most
  })
  const top = Math.max(...peaks) || 1
  return peaks.map((p) => Number((p / top).toFixed(2)))
}

/** Fewer bars on a narrow box: each keeps the loudest value it stands for. */
export function squeeze(peaks: readonly number[], count: number) {
  if (peaks.length <= count) return [...peaks]
  return Array.from({ length: count }, (_, i) => {
    const from = Math.floor((i * peaks.length) / count)
    const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / count))
    return Math.max(...peaks.slice(from, to))
  })
}

function Wave({ bars }: { bars: number[] }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${bars.length * 4} 40`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
    >
      {bars.map((p, i) => {
        const height = Math.max(2, p * 40)
        return <rect key={i} x={i * 4 + 0.75} width={2.5} y={(40 - height) / 2} height={height} rx={1} />
      })}
    </svg>
  )
}

export interface AudioPlayerProps {
  src: string
  title: string
  /** Who made it, or when. */
  detail?: ReactNode
  /** Loudness from 0 to 1, evenly spread over the length. Make it once with `peaksFrom`. */
  peaks: readonly number[]
  /** Length in seconds, shown before the file has loaded. */
  length?: number
  className?: string
}

/** Sound with its shape drawn, so people see where the quiet and loud parts are and can jump there. */
export function AudioPlayer({ src, title, detail, peaks, length: known = 0, className }: AudioPlayerProps) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(known)
  const [speed, setSpeed] = useState(1)
  const [failed, setFailed] = useState(false)
  const [at, setAt] = useState<number | null>(null)

  // The file can be known before React listens, when the page came from the server.
  useEffect(() => {
    if (Number.isFinite(audio.current?.duration)) setLength(audio.current?.duration ?? 0)
    if (audio.current?.error) setFailed(true)
  }, [])

  // timeupdate comes four times a second, too few for a line that moves smoothly.
  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function tick() {
      setTime(audio.current?.currentTime ?? 0)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const toggle = () => {
    const el = audio.current
    if (!el) return
    if (el.paused) el.play()?.catch(() => {})
    else el.pause()
  }
  const seek = (to: number) => {
    if (audio.current) audio.current.currentTime = to
    setTime(to)
  }
  const measured = (seconds: number) => Number.isFinite(seconds) && setLength(seconds)
  const bars = squeeze(peaks, 72)
  const done = length ? Math.min(1, time / length) : 0

  return (
    <section
      data-slot="audio-player"
      aria-label={title}
      className={cn('flex w-full min-w-0 items-center gap-3.5', className)}
    >
      {/* biome-ignore lint/a11y/useMediaCaption: put a transcript next to it, sound has no picture to caption */}
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(event) => {
          event.currentTarget.playbackRate = speed
          measured(event.currentTarget.duration)
        }}
        // Another src stops the sound without a pause event.
        onEmptied={() => {
          setPlaying(false)
          setFailed(false)
          setTime(0)
          setLength(known)
        }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onError={() => setFailed(true)}
      />
      <Button
        size="icon-lg"
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        disabled={failed}
        className="rounded-full"
        onClick={toggle}
      >
        {playing ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
      </Button>
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex min-w-0 items-baseline gap-2 text-sm">
          <span className="truncate font-medium" title={title}>
            {title}
          </span>
          {detail && <span className="min-w-0 truncate text-muted-foreground max-sm:hidden">{detail}</span>}
        </div>
        {failed ? (
          <p role="alert" className="py-2 text-destructive-text text-sm">
            This recording could not be loaded. Reload the page to try again.
          </p>
        ) : (
          <SliderPrimitive.Root
            // The steps are a tenth of a second for the pointer, far too small for a key.
            onKeyDownCapture={(event) => {
              const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key]
              if (!by || event.shiftKey) return
              event.preventDefault()
              seek(Math.min(length, Math.max(0, time + by)))
            }}
            min={0}
            max={Math.max(length, 0.1)}
            step={0.1}
            largeStep={10}
            value={Math.min(time, Math.max(length, 0.1))}
            onValueChange={(next) => seek(next)}
            disabled={!length}
          >
            <SliderPrimitive.Control
              onPointerMove={(event) => {
                const box = event.currentTarget.getBoundingClientRect()
                setAt(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)))
              }}
              onPointerLeave={() => setAt(null)}
              className="relative flex h-11 w-full cursor-pointer touch-none select-none items-center"
            >
              <SliderPrimitive.Track className="h-9 w-full">
                <span className="absolute inset-0 fill-border-strong">
                  <Wave bars={bars} />
                </span>
                <span
                  className="absolute inset-0 fill-active"
                  style={{ clipPath: `inset(0 ${(1 - done) * 100}% 0 0)` }}
                >
                  <Wave bars={bars} />
                </span>
                <SliderPrimitive.Thumb
                  getAriaLabel={() => 'Position'}
                  getAriaValueText={(_, value) => `${clock(value)} of ${clock(length)}`}
                  className="h-full w-0.5 rounded-full bg-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-2"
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
        )}
      </div>
      <div className="grid shrink-0 justify-items-end gap-1 self-stretch">
        <span className="text-muted-foreground text-xs leading-[1.75] tabular-nums">
          {clock(time)} / {clock(length)}
        </span>
        <SpeedMenu
          speed={speed}
          onSpeedChange={(next) => {
            setSpeed(next)
            if (audio.current) audio.current.playbackRate = next
          }}
        />
      </div>
    </section>
  )
}
