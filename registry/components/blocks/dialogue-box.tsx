'use client'

import { CaretDownIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useGamepad } from '@/hooks/use-gamepad'
import { cn } from '@/lib/cn'

export interface DialogueLine {
  id: string
  /** Who speaks. Leave it out for thoughts and descriptions. */
  who?: string
  text: string
  portrait?: ReactNode
  /** The line that follows. Without it, the next one in the list. `end` closes the talk. */
  to?: string
  /** Up to four. The talk waits for one of them. */
  choices?: { label: string; to: string }[]
}

export interface DialogueBoxProps extends Omit<ComponentProps<'section'>, 'children'> {
  lines: DialogueLine[]
  /** The id to begin with. */
  start?: string
  /** Letters a second. 0 shows each line at once. */
  speed?: number
  onEnd?: () => void
  /** Called with the choice that was made, for the game to remember. */
  onChoice?: (line: string, to: string) => void
}

/**
 * Talk, one line at a time. A press finishes the line, the next one goes on. Sentences end with a
 * short breath. People who asked for less movement get whole lines.
 */
export function DialogueBox({
  lines,
  start,
  speed = 42,
  onEnd,
  onChoice,
  className,
  ...props
}: DialogueBoxProps) {
  const [id, setId] = useState(start ?? lines[0]?.id)
  const index = lines.findIndex((l) => l.id === id)
  const line = lines[index]
  const [count, setCount] = useState(0)
  const [pick, setPick] = useState(0)
  const options = useRef<(HTMLElement | null)[]>([])
  const box = useRef<HTMLElement>(null)
  const text = line?.text ?? ''
  const whole = count >= text.length
  const choices = whole ? line?.choices : undefined

  useEffect(() => {
    const calm = speed === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPick(0)
    if (calm) {
      setCount(text.length)
      return
    }
    setCount(0)
    let n = 0
    let timer: ReturnType<typeof setTimeout>
    const type = () => {
      n += 1
      // A press may have finished the line already. Never go back from that.
      setCount((now) => Math.max(now, n))
      if (n >= text.length) return
      const letter = text[n - 1] ?? ''
      const breath = /[.!?…]/.test(letter) ? 9 : /[,;:]/.test(letter) ? 4 : 1
      timer = setTimeout(type, (1000 / speed) * breath)
    }
    timer = setTimeout(type, 1000 / speed)
    return () => clearTimeout(timer)
  }, [text, speed])

  const jump = useCallback(
    (to?: string) => {
      if (to === 'end' || !to) return onEnd?.()
      // Emptied here and not in the effect, or the next line would flash up whole for one frame.
      if (to !== id) setCount(0)
      setId(to)
      box.current?.focus({ preventScroll: true })
    },
    [id, onEnd],
  )
  const on = () => {
    if (!whole) setCount(text.length)
    else if (!line?.choices) jump(line?.to ?? lines[index + 1]?.id)
  }
  const choose = (n: number) => {
    const choice = choices?.[n]
    if (!choice || !line) return
    onChoice?.(line.id, choice.to)
    jump(choice.to)
  }
  const step = (by: number) => {
    if (!choices) return
    const next = (pick + by + choices.length) % choices.length
    setPick(next)
    options.current[next]?.focus({ preventScroll: true })
  }
  useGamepad((button) => {
    if (button === 'confirm') choices ? choose(pick) : on()
    else if (button === 'up') step(-1)
    else if (button === 'down') step(1)
  })

  if (!line) return null
  return (
    <section
      ref={box}
      data-slot="dialogue-box"
      aria-label={line.who ? `${line.who} speaks` : 'Talk'}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the box takes the keys that move the talk on
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') step(1)
        else if (e.key === 'ArrowUp') step(-1)
        else if (e.target === e.currentTarget && (e.key === ' ' || e.key === 'Enter'))
          choices ? choose(pick) : on()
        else return
        e.preventDefault()
      }}
      onClick={on}
      className={cn(
        'relative flex min-h-36 w-full max-w-2xl cursor-pointer select-none gap-5 rounded-xl border border-border-strong bg-background/92 p-5 text-foreground',
        className,
      )}
      {...props}
    >
      {line.portrait && (
        <div className="image-edge size-20 shrink-0 overflow-hidden rounded-lg sm:size-24">
          {line.portrait}
        </div>
      )}
      <div className="min-w-0 flex-1">
        {line.who && <p className="font-semibold text-brand-text">{line.who}</p>}
        {/* Read out as a whole. The letters are only for the eye. The hidden rest keeps words from jumping lines. */}
        <p className="sr-only" aria-live="polite">
          {text}
        </p>
        <p aria-hidden className="mt-1 max-w-[56ch] text-lg">
          {text.slice(0, count)}
          <span className="invisible">{text.slice(count)}</span>
        </p>
        {/* The answers have their room from the start, so the line being read never moves. */}
        {line.choices && (
          <ul
            className={cn(
              'mt-3 grid justify-items-start gap-1 transition-opacity duration-base ease-out',
              !whole && 'invisible opacity-0',
            )}
          >
            {line.choices.map((c, i) => (
              <li key={c.label}>
                <Button
                  ref={(el: HTMLElement | null) => {
                    options.current[i] = el
                  }}
                  variant={i === pick ? 'soft' : 'ghost'}
                  className="-ml-3 h-auto min-h-control-md whitespace-normal py-1.5 text-left"
                  onFocus={() => setPick(i)}
                  onPointerEnter={() => setPick(i)}
                  onClick={(e) => {
                    e.stopPropagation()
                    choose(i)
                  }}
                >
                  {c.label}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {whole && !line.choices && (
        <CaretDownIcon
          aria-hidden
          weight="fill"
          className="absolute right-4 bottom-3.5 size-4 text-brand-text motion-safe:animate-bounce"
        />
      )}
    </section>
  )
}
