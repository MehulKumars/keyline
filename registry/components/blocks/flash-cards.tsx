'use client'

import { type ComponentProps, type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { cn } from '@/lib/cn'

export interface FlashCard {
  id: string
  /** The question, asked so that there is one answer. */
  front: ReactNode
  back: ReactNode
  /** Where it comes from, such as the lesson. */
  source?: { title: string; href: string }
}

export type Recall = 'forgot' | 'slow' | 'knew'

const GRADES: { recall: Recall; label: string }[] = [
  { recall: 'forgot', label: 'Forgot it' },
  { recall: 'slow', label: 'Took a while' },
  { recall: 'knew', label: 'Knew it' },
]

export interface FlashCardsProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  cards: FlashCard[]
  /** When a card comes back after each grade, in words: "in 4 days". Your schedule decides. */
  comesBack: (card: FlashCard, recall: Recall) => string
  onGrade?: (card: FlashCard, recall: Recall) => void
  /** What to do after the last card. */
  after?: ReactNode
}

/** Cards answered from memory. A forgotten one comes back at the end of the round. */
export function FlashCards({
  title,
  cards,
  comesBack,
  onGrade,
  after,
  className,
  ...props
}: FlashCardsProps) {
  const [queue, setQueue] = useState(cards)
  const [open, setOpen] = useState(false)
  const [first, setFirst] = useState<Record<string, Recall>>({})
  const stage = useRef<HTMLDivElement>(null)
  const card = queue[0]
  const kept = cards.filter((c) => first[c.id] === 'knew').length
  const forgotten = cards.filter((c) => first[c.id] === 'forgot')

  const show = () => {
    setOpen(true)
    // The button that was pressed is gone, so keep the keyboard on the card.
    stage.current?.focus()
  }
  const grade = (recall: Recall) => {
    if (!card) return
    // Only the first try counts for the schedule. The second one today is practice.
    if (!first[card.id]) {
      setFirst({ ...first, [card.id]: recall })
      onGrade?.(card, recall)
    }
    setQueue(recall === 'forgot' ? [...queue.slice(1), card] : queue.slice(1))
    setOpen(false)
    stage.current?.focus()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || !card) return
    const onControl = (e.target as HTMLElement).closest('button, a')
    if (!open && (e.key === ' ' || e.key === 'Enter') && !onControl) {
      e.preventDefault()
      show()
    }
    const pick = GRADES[Number(e.key) - 1]
    if (open && pick) grade(pick.recall)
  }

  return (
    <section
      data-slot="flash-cards"
      aria-label={title}
      onKeyDown={onKeyDown}
      className={cn('grid min-w-0 gap-4', className)}
      {...props}
    >
      <div className="flex items-baseline justify-between gap-6 text-sm">
        <h2 className="font-semibold">{title}</h2>
        {cards.length > 0 && (
          <p className="text-muted-foreground tabular-nums">
            {card ? (queue.length === 1 ? 'Last card' : `${queue.length} cards left`) : 'Done for today'}
          </p>
        )}
      </div>
      <div
        ref={stage}
        tabIndex={-1}
        className="panel grid min-h-80 content-between gap-8 rounded-xl p-6 outline-none sm:p-10"
      >
        {card ? (
          <>
            <div>
              <div className="type-display max-w-[24ch] text-balance text-3xl">{card.front}</div>
              <div aria-live="polite">
                {open && (
                  <div className="mt-6 border-t pt-6">
                    <div className="max-w-[56ch] text-lg">{card.back}</div>
                    {card.source && (
                      <a
                        href={card.source.href}
                        className="hit-area mt-3 inline-block rounded-sm text-muted-foreground text-sm underline underline-offset-4 hover:text-foreground"
                      >
                        From {card.source.title}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
            {open ? (
              <div>
                <p className="mb-3 text-muted-foreground text-sm">
                  How was it? An honest answer brings it back at the right time.
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {GRADES.map((g, i) => (
                    <Button
                      key={g.recall}
                      variant="outline"
                      className="h-auto justify-between py-2.5 text-left"
                      onClick={() => grade(g.recall)}
                    >
                      <span>
                        <span className="block">{g.label}</span>
                        <span className="block font-normal text-muted-foreground">
                          Again {comesBack(card, g.recall)}
                        </span>
                      </span>
                      <Kbd className="pointer-coarse:hidden">{i + 1}</Kbd>
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <p className="text-muted-foreground text-sm">Say it in your head first.</p>
                <Button onClick={show} className="max-sm:w-full">
                  Show the answer
                </Button>
              </div>
            )}
          </>
        ) : (
          <>
            <div>
              <p className="type-display text-balance text-3xl">
                {cards.length === 0
                  ? 'Nothing is due today.'
                  : kept === cards.length
                    ? 'You knew all of them.'
                    : `You knew ${kept} of ${cards.length} right away.`}
              </p>
              {cards.length === 0 && (
                <p className="mt-3 max-w-[48ch] text-muted-foreground">
                  Cards turn up here shortly before you would forget them.
                </p>
              )}
              {forgotten.length > 0 && (
                <div className="mt-6 text-sm">
                  <p className="text-muted-foreground">These come back soonest:</p>
                  <ul className="mt-2 divide-y border-y">
                    {forgotten.map((c) => (
                      <li key={c.id} className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 py-2.5">
                        <span>{c.front}</span>
                        <span className="text-muted-foreground">{comesBack(c, 'forgot')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {after && <div>{after}</div>}
          </>
        )}
      </div>
    </section>
  )
}
