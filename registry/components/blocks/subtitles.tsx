'use client'

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export interface SubtitleCue {
  id: string
  /** Who speaks. Said once: leave it out while the same person goes on. */
  who?: string
  text: string
  /** A noise and not speech: "A door closes upstairs". */
  sound?: boolean
  /** Where it comes from when that cannot be seen. */
  from?: 'left' | 'right'
}

const SIZE = {
  small: 'text-base',
  medium: 'text-xl',
  large: 'text-2xl sm:text-3xl',
  huge: 'text-3xl sm:text-5xl',
}
const BACK = {
  /** A hard edge in the page colour keeps the letters readable on a light wall. */
  none: '[text-shadow:0_0_2px_var(--background),0_1px_2px_var(--background)]',
  soft: 'bg-background/75',
  solid: 'bg-background',
}

export interface SubtitlesProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What is heard now. The last three are shown, oldest first. */
  cues: SubtitleCue[]
  size?: keyof typeof SIZE
  background?: keyof typeof BACK
  /** Names in front of speech. */
  names?: boolean
  /** Descriptions of noises. */
  sounds?: boolean
}

/** Speech and noises over a game, as the player set them. Put it in the lower middle, above the readouts. */
export function Subtitles({
  cues,
  size = 'medium',
  background = 'soft',
  names = true,
  sounds = true,
  className,
  ...props
}: SubtitlesProps) {
  const shown = cues.filter((c) => sounds || !c.sound).slice(-3)
  return (
    <div
      data-slot="subtitles"
      className={cn(
        'pointer-events-none grid w-full justify-items-center gap-1.5 text-pretty text-center text-foreground',
        SIZE[size],
        className,
      )}
      {...props}
    >
      {shown.map((c) => (
        <p key={c.id} className="flex max-w-[38ch] items-stretch gap-1">
          {c.from === 'left' && <Side to="left" />}
          <span className={cn('min-w-0 px-3 py-1', BACK[background], c.sound && 'text-muted-foreground')}>
            {names && c.who && !c.sound && <span className="font-semibold text-brand-text">{c.who}: </span>}
            {c.sound ? `[${c.text}]` : c.text}
          </span>
          {c.from === 'right' && <Side to="right" />}
        </p>
      ))}
    </div>
  )
}

function Side({ to }: { to: 'left' | 'right' }) {
  const Icon = to === 'left' ? CaretLeftIcon : CaretRightIcon
  return (
    <span className="flex shrink-0 items-center bg-background/75 px-1">
      <Icon aria-hidden weight="fill" className="size-[0.8em]" />
      <span className="sr-only">From the {to}</span>
    </span>
  )
}
