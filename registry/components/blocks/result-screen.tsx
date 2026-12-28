'use client'

import { ShareNetworkIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useGamepad } from '@/hooks/use-gamepad'
import { cn } from '@/lib/cn'

export interface ResultAction {
  label: string
  onSelect: () => void
}

export interface ResultScreenProps extends Omit<ComponentProps<'section'>, 'title'> {
  outcome: 'won' | 'lost'
  /** What happened, in the words of the game: "Ines is out", "The lamp went dark". */
  title: ReactNode
  /** After a loss: what did it, and what to try. After a win: what it changes. */
  line?: ReactNode
  /** The one number people compare. */
  score?: {
    label: string
    value: ReactNode
    /** Against the best so far: "14 seconds faster than your best". */
    compared?: ReactNode
  }
  /** Two to five smaller results. */
  facts?: { label: string; value: ReactNode }[]
  /** The first is what most people want now: the next level, or trying again. */
  actions: [ResultAction, ...ResultAction[]]
  /** The exact text that is shared. It is shown before anything is sent. */
  share?: { text: string; url?: string }
  /** The first action takes the focus, so a retry is one press away. */
  autoFocus?: boolean
}

/** The end of a round: what happened, how it went, and what to do now. Same calm layout for both ends. */
export function ResultScreen({
  outcome,
  title,
  line,
  score,
  facts = [],
  actions,
  share,
  autoFocus,
  className,
  children,
  ...props
}: ResultScreenProps) {
  const list = useRef<HTMLDivElement>(null)
  const [note, setNote] = useState('')

  // Only when it appears.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (autoFocus) list.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [])

  const step = (by: number) => {
    const all = [...(list.current?.querySelectorAll('button') ?? [])]
    const at = all.indexOf(document.activeElement as HTMLButtonElement)
    all[at < 0 ? 0 : (at + by + all.length) % all.length]?.focus({ preventScroll: true })
  }
  useGamepad((button) => {
    if (button === 'up' || button === 'left') step(-1)
    else if (button === 'down' || button === 'right') step(1)
    else if (button === 'confirm') {
      if (list.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).click()
      else actions[0].onSelect()
    }
  })
  const key = (e: KeyboardEvent) => {
    const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]
    if (!by) return
    e.preventDefault()
    step(by)
  }
  const send = async () => {
    if (!share) return
    try {
      if (navigator.share) await navigator.share(share)
      else {
        await navigator.clipboard.writeText([share.text, share.url].filter(Boolean).join(' '))
        setNote('Copied. Paste it where you like.')
      }
    } catch (e) {
      // Closing the share window is not a mistake.
      if ((e as Error).name !== 'AbortError') setNote('Could not copy it. Select the text above instead.')
    }
  }

  return (
    <section
      data-slot="result-screen"
      data-outcome={outcome}
      className={cn('grid w-full max-w-xl gap-8 text-foreground', className)}
      {...props}
    >
      <div>
        <h2 className="type-display text-balance text-5xl">{title}</h2>
        {line && <p className="mt-3 max-w-[46ch] text-lg text-muted-foreground">{line}</p>}
      </div>
      {children}
      {(score || facts.length > 0) && (
        <div className="grid gap-5">
          {score && (
            <div>
              <p className="text-muted-foreground">{score.label}</p>
              <p className="type-display text-6xl tabular-nums">{score.value}</p>
              {score.compared && <p className="mt-1 text-brand-text">{score.compared}</p>}
            </div>
          )}
          {facts.length > 0 && (
            <dl className="divide-y border-y">
              {facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-6 py-2.5">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd className="text-right font-medium tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: arrows move between the buttons inside */}
      <div ref={list} onKeyDown={key} className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {actions.map((a, i) => (
          <Button key={a.label} size="lg" variant={i ? 'secondary' : 'primary'} onClick={a.onSelect}>
            {a.label}
          </Button>
        ))}
      </div>
      {share && (
        <div className="grid gap-2 text-sm">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="min-w-0 max-w-[44ch] flex-1 basis-56 text-muted-foreground">“{share.text}”</p>
            <Button variant="ghost" onClick={send}>
              <ShareNetworkIcon /> Share this
            </Button>
          </div>
          <p role="status" className="min-h-5">
            {note}
          </p>
        </div>
      )}
    </section>
  )
}
