'use client'

import { type ReactNode, type RefObject, useRef } from 'react'
import { cn } from '@/lib/cn'

export type PhoneFrameRef = RefObject<HTMLDivElement | null>

export interface PhoneStageScreen {
  /** Says under the frame what is shown: "Nothing found". */
  label: string
  /** Gets the frame, so that drawers can open inside it: `<DrawerContent container={frame}>`. */
  render: (frame: PhoneFrameRef) => ReactNode
}

function Frame({ label, render }: PhoneStageScreen) {
  const frame = useRef<HTMLDivElement>(null)
  return (
    <figure className="w-full shrink-0 snap-center max-md:not-first:hidden md:grid md:w-[23.5rem] md:gap-3">
      <div
        ref={frame}
        // The transform keeps everything `fixed` inside the frame.
        className="relative h-dvh translate-z-0 overflow-hidden bg-background text-base md:h-[46rem] md:rounded-2xl md:border md:border-border-strong"
      >
        {render(frame)}
      </div>
      <figcaption className="text-center text-muted-foreground text-sm max-md:hidden">{label}</figcaption>
    </figure>
  )
}

/** Screens of a phone app next to each other. On a real phone the first one fills the screen. */
export function PhoneStage({ screens, className }: { screens: PhoneStageScreen[]; className?: string }) {
  return (
    <div data-slot="phone-stage" className={cn('min-h-dvh md:bg-sunken', className)}>
      <div className="mx-auto flex w-full snap-x gap-8 overflow-x-auto md:w-fit md:max-w-full md:px-6 md:py-10">
        {screens.map((screen) => (
          <Frame key={screen.label} {...screen} />
        ))}
      </div>
    </div>
  )
}
