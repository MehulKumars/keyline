'use client'

import { ArrowClockwiseIcon, CameraIcon, ImageIcon, LightningIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react'
import { PhoneStage } from '@/components/blocks/phone-stage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

type CameraState = 'ask' | 'opening' | 'live' | 'taken' | 'blocked' | 'used'

export interface PhoneCameraProps {
  /** What the picture is for. Stands above it the whole time. */
  title: string
  /** Why the camera is needed, shown before the system asks. */
  reason?: string
  /** One short sentence on how to hold the phone. */
  hint?: string
  /** Shown in place of the camera, for a demo or a test. Nothing is asked then. */
  scene?: ReactNode
  state?: CameraState
  onUse?: (picture: Blob | null, note: string) => void
  onClose?: () => void
  className?: string
}

function stop(stream: RefObject<MediaStream | undefined>) {
  for (const track of stream.current?.getTracks() ?? []) track.stop()
  stream.current = undefined
}

/**
 * Take one picture, look at it, use it or take it again. The system is asked for the camera only
 * after a press on the button that says so. Fills its parent.
 */
export function PhoneCamera({
  title,
  reason = 'The camera opens only for this picture. You see it before anything is sent.',
  hint,
  scene,
  state: start = 'ask',
  onUse,
  onClose,
  className,
}: PhoneCameraProps) {
  const [state, setState] = useState(start)
  const [light, setLight] = useState(false)
  const [note, setNote] = useState('')
  const [picture, setPicture] = useState<{ url: string; blob: Blob }>()
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream>(undefined)
  const files = useRef<HTMLInputElement>(null)

  useEffect(() => () => stop(stream), [])
  useEffect(() => () => void (picture && URL.revokeObjectURL(picture.url)), [picture])
  useEffect(() => {
    if (state === 'live' && video.current && stream.current) video.current.srcObject = stream.current
  }, [state])

  async function open() {
    if (scene) return setState('live')
    setState('opening')
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      setState('live')
    } catch {
      setState('blocked')
    }
  }
  function keep(blob: Blob) {
    setPicture({ url: URL.createObjectURL(blob), blob })
    stop(stream)
    setState('taken')
  }
  function shoot() {
    if (scene) return setState('taken')
    const from = video.current
    if (!from?.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = from.videoWidth
    canvas.height = from.videoHeight
    canvas.getContext('2d')?.drawImage(from, 0, 0)
    canvas.toBlob((blob) => blob && keep(blob), 'image/jpeg', 0.9)
  }

  const showing = state === 'live' || state === 'taken' || state === 'used'
  const foot = 'grid shrink-0 gap-2 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]'
  const chooser = (
    <Button size="lg" variant="secondary" onClick={() => files.current?.click()}>
      <ImageIcon /> Choose a picture instead
    </Button>
  )

  return (
    <div
      data-slot="phone-camera"
      className={cn('flex h-full min-h-0 flex-col bg-background text-foreground', className)}
    >
      <header className="flex shrink-0 items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        <Button variant="ghost" size="icon" aria-label="Close the camera" onClick={onClose}>
          <XIcon />
        </Button>
        <h1 className="min-w-0 flex-1 truncate text-center font-semibold text-base">{title}</h1>
        {state === 'live' ? (
          <Button
            variant={light ? 'soft' : 'ghost'}
            size="icon"
            aria-label="Light"
            aria-pressed={light}
            onClick={() => {
              setLight(!light)
              const track = stream.current?.getVideoTracks()[0]
              // Only some phones have it. The others ignore the wish.
              track
                ?.applyConstraints({ advanced: [{ torch: !light } as MediaTrackConstraintSet] })
                .catch(() => {})
            }}
          >
            <LightningIcon weight={light ? 'fill' : 'regular'} />
          </Button>
        ) : (
          <span className="w-control-md" />
        )}
      </header>

      <input
        ref={files}
        type="file"
        accept="image/*"
        aria-label="Choose a picture"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) keep(file)
        }}
      />

      {showing ? (
        <>
          <div className="relative mx-3 min-h-0 flex-1 overflow-hidden rounded-2xl bg-sunken [&>svg]:size-full">
            {scene ??
              (state === 'live' ? (
                // biome-ignore lint/a11y/useMediaCaption: this is the live view of the camera
                <video ref={video} autoPlay playsInline muted className="size-full object-cover" />
              ) : (
                picture && <img src={picture.url} alt="What you took" className="size-full object-cover" />
              ))}
            {state === 'live' && (
              <>
                <Corners />
                {hint && (
                  <p className="absolute inset-x-8 bottom-15 mx-auto w-fit rounded-lg bg-background px-3 py-1.5 text-center text-sm">
                    {hint}
                  </p>
                )}
              </>
            )}
          </div>
          {state === 'live' ? (
            <div className="grid shrink-0 grid-cols-3 items-center px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Choose a picture"
                className="justify-self-start"
                onClick={() => files.current?.click()}
              >
                <ImageIcon />
              </Button>
              {/* design-ok: the round shutter every camera has */}
              <button
                type="button"
                aria-label="Take the picture"
                onClick={shoot}
                className="pressable grid size-18 place-items-center justify-self-center rounded-full border-4 border-foreground"
              >
                <span className="size-14 rounded-full bg-foreground" />
              </button>
            </div>
          ) : state === 'taken' ? (
            <div className={foot}>
              <Input
                aria-label="Note"
                placeholder="Add a note, if it needs one"
                value={note}
                onValueChange={setNote}
                className="h-control-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <Button size="lg" variant="secondary" onClick={open}>
                  <ArrowClockwiseIcon /> Retake
                </Button>
                <Button
                  size="lg"
                  onClick={() => {
                    onUse?.(picture?.blob ?? null, note)
                    setState('used')
                  }}
                >
                  Use picture
                </Button>
              </div>
            </div>
          ) : (
            <div className={foot}>
              <p role="status" className="font-medium">
                Added to {title.toLowerCase()}
              </p>
              {note && <p className="text-muted-foreground text-sm">{note}</p>}
              <Button size="lg" variant="secondary" onClick={open}>
                Take another
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="relative mx-3 grid min-h-0 flex-1 place-items-center rounded-2xl bg-sunken p-8">
            <Corners />
            {state === 'opening' ? (
              <p role="status" className="flex items-center gap-2 text-sm">
                <Spinner /> Waiting for your answer
              </p>
            ) : (
              <div className="grid justify-items-center gap-2 text-center">
                <CameraIcon aria-hidden className="mb-2 size-10 text-muted-foreground" />
                <h2 className="font-semibold text-lg">
                  {state === 'blocked' ? 'The camera is switched off' : 'Your phone will ask first'}
                </h2>
                <p className="max-w-[34ch] text-muted-foreground text-sm">
                  {state === 'blocked'
                    ? 'You or this phone said no earlier. Open the settings of this site or app, allow Camera, then come back.'
                    : reason}
                </p>
              </div>
            )}
          </div>
          <div className={foot}>
            <Button size="lg" disabled={state === 'opening'} onClick={open}>
              {state === 'blocked' ? 'Try again' : 'Open the camera'}
            </Button>
            {chooser}
          </div>
        </>
      )}
    </div>
  )
}

/** Four corners that say where the thing belongs. */
function Corners() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-6 [&>span]:absolute [&>span]:size-7">
      <span className="top-0 left-0 rounded-tl-lg border-foreground border-t-3 border-l-3" />
      <span className="top-0 right-0 rounded-tr-lg border-foreground border-t-3 border-r-3" />
      <span className="bottom-0 left-0 rounded-bl-lg border-foreground border-b-3 border-l-3" />
      <span className="right-0 bottom-0 rounded-br-lg border-foreground border-r-3 border-b-3" />
    </span>
  )
}

/** A window with a crack in its lower pane, drawn. It stands in for what the camera sees. */
function CrackedWindow() {
  return (
    <svg
      viewBox="0 0 300 420"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A window with a cracked pane"
    >
      <rect width="300" height="420" className="fill-secondary" />
      <rect y="352" width="300" height="68" className="fill-muted" />
      <rect x="52" y="48" width="196" height="284" rx="4" className="fill-border-strong" />
      <path
        d="M66 62h78v118H66ZM156 62h78v118h-78ZM66 192h78v126H66ZM156 192h78v126h-78Z"
        className="fill-info-soft"
      />
      <path d="M66 150c26-24 48-6 78-22v52H66Zm90-26c30-14 50 8 78-6v62h-78Z" className="fill-success-line" />
      <path d="M66 192h78v36c-28 10-50-8-78 8Zm90 0h78v30c-24 14-52-6-78 6Z" className="fill-success-soft" />
      <g className="fill-none stroke-foreground" strokeWidth="1.6" strokeLinejoin="round">
        <path d="m190 262-12-20 4-22-10-28M190 262l24-14 20-22M190 262l-18 12-16 2M190 262l8 26-4 30M190 262l22 14 22 6M178 242l-22-8M198 288l24 30M214 248l-4-24" />
      </g>
      <rect x="40" y="326" width="220" height="16" rx="3" className="fill-card" />
      <path d="M144 176h12v24h-12Z" className="fill-foreground" />
      <path d="M262 326c-4-20 2-34 14-40 4 18 0 30-10 40Z" className="fill-success" />
      <path d="M254 326h26l-4 30h-18Z" className="fill-brand" />
    </svg>
  )
}

/** Before the question, with the camera open, and after the picture. Filled in for a flat handover. */
export function PhoneCameraScreens() {
  const job = {
    title: 'Kitchen window',
    hint: 'Step back until the whole frame is in',
    scene: <CrackedWindow />,
    reason: 'Your landlord gets this picture with today’s date. You see it before it is added.',
  }
  return (
    <PhoneStage
      screens={[
        { label: 'Before the phone asks', render: () => <PhoneCamera {...job} /> },
        { label: 'Taking it', render: () => <PhoneCamera {...job} state="live" /> },
        { label: 'Use it or take it again', render: () => <PhoneCamera {...job} state="taken" /> },
      ]}
    />
  )
}
