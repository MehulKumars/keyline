'use client'

import { MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type PointerEvent, useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/cn'

/** What the person set: the middle of the cut as a part of the picture, 0 to 1, and how far in it is. */
export interface Crop {
  x: number
  y: number
  zoom: number
}

/** The piece that is kept, as parts of the picture from 0 to 1. */
export interface CropArea {
  x: number
  y: number
  width: number
  height: number
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/** The piece a crop keeps. `picture` and `ratio` are width divided by height. It never leaves the picture. */
export function cropArea({ x, y, zoom }: Crop, picture: number, ratio: number): CropArea {
  const width = Math.min(1, ratio / picture) / zoom
  const height = Math.min(1, picture / ratio) / zoom
  return {
    x: clamp(x - width / 2, 0, 1 - width),
    y: clamp(y - height / 2, 0, 1 - height),
    width,
    height,
  }
}

/** Cuts the piece out as a file. A picture from another site needs CORS headers, or the browser refuses. */
export async function cutImage(
  src: string,
  area: CropArea,
  { width = 512, type = 'image/webp', quality = 0.9 } = {},
): Promise<Blob> {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.src = src
  await image.decode()
  const [w, h] = [area.width * image.naturalWidth, area.height * image.naturalHeight]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round((width * h) / w)
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('This browser cannot draw pictures.')
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(
    image,
    area.x * image.naturalWidth,
    area.y * image.naturalHeight,
    w,
    h,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  return new Promise((done, fail) =>
    canvas.toBlob(
      (blob) => (blob ? done(blob) : fail(new Error('The picture could not be cut.'))),
      type,
      quality,
    ),
  )
}

export interface ImageCropProps {
  src: string
  /** What is in the picture. */
  alt: string
  /** Width divided by height of the piece that is kept. */
  ratio?: number
  /** Shows the round edge of a profile picture. The file itself stays square. */
  round?: boolean
  defaultValue?: Crop
  /** Runs once the picture is known, and while it moves. Keep the last area and give it to `cutImage` when the person saves. */
  onValueChange?: (area: CropArea, crop: Crop) => void
  maxZoom?: number
  className?: string
}

/** Choose the part of a picture to keep: drag it, pinch it, or use the arrow keys and the slider. */
export function ImageCrop({
  src,
  alt,
  ratio = 1,
  round = false,
  defaultValue = { x: 0.5, y: 0.5, zoom: 1 },
  onValueChange,
  maxZoom = 4,
  className,
}: ImageCropProps) {
  const [crop, setCrop] = useState(defaultValue)
  /** Width divided by height of the picture, once it is known. */
  const [picture, setPicture] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const [moving, setMoving] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const help = useId()
  const area = cropArea(crop, picture ?? ratio, ratio)
  /** The newest crop, also between two renders: two fingers move in the same frame, and both count. */
  const live = useRef(crop)

  const change = (next: Crop) => {
    if (!picture) return
    const zoom = clamp(next.zoom, 1, maxZoom)
    const kept = cropArea({ ...next, zoom }, picture, ratio)
    // Stored inside the edges, so dragging back from an edge answers at once.
    const settled = { x: kept.x + kept.width / 2, y: kept.y + kept.height / 2, zoom }
    live.current = settled
    setCrop(settled)
    onValueChange?.(kept, settled)
  }
  const latest = useRef(change)
  latest.current = change

  const measure = (el: HTMLImageElement | null) => {
    if (el?.naturalWidth) setPicture(el.naturalWidth / el.naturalHeight)
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: another picture starts from the beginning
  useEffect(() => {
    setFailed(false)
    if (image.current?.complete) measure(image.current)
  }, [src])

  // Reports the first area too, so saving without moving anything works.
  useEffect(() => {
    if (picture) latest.current(live.current)
  }, [picture])

  // A trackpad pinch arrives as a wheel with Ctrl. React listens passively and could not stop the page zoom.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return
      event.preventDefault()
      latest.current({ ...live.current, zoom: live.current.zoom * Math.exp(-event.deltaY / 200) })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const all = fingers.current
    const before = all.get(event.pointerId)
    if (!before) return
    const box = event.currentTarget.getBoundingClientRect()
    const now = { x: event.clientX, y: event.clientY }
    const other = [...all].find(([id]) => id !== event.pointerId)?.[1]
    const apart = (p: { x: number; y: number }) => (other ? Math.hypot(p.x - other.x, p.y - other.y) : 1)
    // With two fingers each one moves the picture half the way.
    const share = other ? 0.5 : 1
    const from = live.current
    const seen = cropArea(from, picture ?? ratio, ratio)
    change({
      x: from.x - ((now.x - before.x) / box.width) * seen.width * share,
      y: from.y - ((now.y - before.y) / box.height) * seen.height * share,
      zoom: from.zoom * (apart(now) / Math.max(1, apart(before))),
    })
    all.set(event.pointerId, now)
  }
  const letGo = (event: PointerEvent<HTMLDivElement>) => {
    fingers.current.delete(event.pointerId)
    setMoving(fingers.current.size > 0)
  }

  const keys = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 0.1 : 0.02
    const moves: Record<string, Partial<Crop>> = {
      ArrowLeft: { x: crop.x - area.width * step },
      ArrowRight: { x: crop.x + area.width * step },
      ArrowUp: { y: crop.y - area.height * step },
      ArrowDown: { y: crop.y + area.height * step },
      '+': { zoom: crop.zoom + 0.1 },
      '=': { zoom: crop.zoom + 0.1 },
      '-': { zoom: crop.zoom - 0.1 },
    }
    const move = moves[event.key]
    if (!move || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    change({ ...crop, ...move })
  }

  const line = 'absolute bg-background/70'
  return (
    <div data-slot="image-crop" className={cn('grid w-full min-w-0 gap-2', className)}>
      <div
        ref={frame}
        role="application"
        aria-label={`Move the picture: ${alt}`}
        aria-describedby={help}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys move the picture
        tabIndex={0}
        data-moving={moving || undefined}
        onKeyDown={keys}
        onPointerDown={(event) => {
          if (!picture || (event.pointerType === 'mouse' && event.button)) return
          event.currentTarget.setPointerCapture?.(event.pointerId)
          fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
          setMoving(true)
        }}
        onPointerMove={drag}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        style={{ aspectRatio: ratio }}
        className="group/crop relative w-full cursor-grab touch-none select-none overflow-hidden rounded-lg bg-sunken data-moving:cursor-grabbing"
      >
        {failed ? (
          <p role="alert" className="absolute inset-0 grid place-items-center p-6 text-center text-sm">
            This picture could not be opened. Choose another file.
          </p>
        ) : (
          <img
            ref={image}
            src={src}
            alt={alt}
            draggable={false}
            onLoad={(event) => measure(event.currentTarget)}
            onError={() => setFailed(true)}
            style={{
              width: `${100 / area.width}%`,
              height: `${100 / area.height}%`,
              left: `${(-area.x / area.width) * 100}%`,
              top: `${(-area.y / area.height) * 100}%`,
            }}
            className={cn('absolute max-w-none', !picture && 'opacity-0')}
          />
        )}
        {round && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_100vmax_var(--overlay)] ring-1 ring-background/70"
          />
        )}
        {/* Thirds, only while it moves: they help to place the subject and hide nothing afterwards. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-quick group-focus-visible/crop:opacity-100 group-data-moving/crop:opacity-100"
        >
          <span className={cn(line, 'inset-y-0 left-1/3 w-px')} />
          <span className={cn(line, 'inset-y-0 left-2/3 w-px')} />
          <span className={cn(line, 'inset-x-0 top-1/3 h-px')} />
          <span className={cn(line, 'inset-x-0 top-2/3 h-px')} />
        </span>
      </div>
      <p id={help} className="sr-only">
        Arrow keys move the picture, plus and minus change the zoom.
      </p>
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom out"
          disabled={!picture || crop.zoom <= 1}
          focusableWhenDisabled
          onClick={() => change({ ...crop, zoom: crop.zoom - 0.25 })}
        >
          <MinusIcon />
        </Button>
        <Slider
          thumbLabels={['Zoom']}
          min={1}
          max={maxZoom}
          step={0.01}
          largeStep={0.5}
          disabled={!picture}
          value={crop.zoom}
          onValueChange={(zoom) => change({ ...crop, zoom: Number(zoom) })}
          formatValue={(n) => `${n.toFixed(1)}×`}
        />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom in"
          disabled={!picture || crop.zoom >= maxZoom}
          focusableWhenDisabled
          onClick={() => change({ ...crop, zoom: crop.zoom + 0.25 })}
        >
          <PlusIcon />
        </Button>
      </div>
    </div>
  )
}
