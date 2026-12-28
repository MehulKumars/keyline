'use client'

import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/cn'

export interface CookiePurpose {
  id: string
  name: string
  /** Who gets what, and for how long. */
  text: ReactNode
}

export type CookieChoice = Record<string, boolean>

export interface CookieNoticeProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  title?: string
  /** What you want to store, and why, in a sentence or two. */
  text: ReactNode
  /** Only what needs a yes. Things the site cannot work without are not asked for. */
  purposes: CookiePurpose[]
  /** Called once with the answer, and again on later visits, so you can start or not start each thing. */
  onChoice?: (choice: CookieChoice) => void
  /** Where the answer is kept. Change it when the purposes change, and people are asked again. */
  storageKey?: string
  /** `page` lets it stand in the text, for a settings page. */
  place?: 'corner' | 'page'
}

/** Yes and no are the same size, the same colour and one press each. Nothing is ticked beforehand. */
export function CookieNotice({
  title = 'May we count visits?',
  text,
  purposes,
  onChoice,
  storageKey = 'cookie-choice',
  place = 'corner',
  className,
  ...props
}: CookieNoticeProps) {
  const [open, setOpen] = useState(place === 'page')
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState<CookieChoice>({})
  const [kept, setKept] = useState<CookieChoice>()

  // biome-ignore lint/correctness/useExhaustiveDependencies: asked once, when the page opens
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (!saved) return setOpen(true)
      const choice: CookieChoice = JSON.parse(saved)
      setKept(choice)
      setPicked(choice)
      if (place === 'corner') onChoice?.(choice)
    } catch {
      setOpen(true)
    }
  }, [])

  const answer = (choice: CookieChoice) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(choice))
    } catch {
      // Without storage the question comes again next time. That is better than guessing.
    }
    onChoice?.(choice)
    setKept(choice)
    setPicked(choice)
    if (place === 'corner') setOpen(false)
  }
  const all = (yes: boolean) => Object.fromEntries(purposes.map((p) => [p.id, yes]))

  if (!open) return null
  return (
    <section
      data-slot="cookie-notice"
      aria-label={title}
      className={cn(
        'w-full max-w-md text-sm',
        place === 'corner' &&
          'fixed right-0 bottom-0 z-40 max-h-dvh overflow-y-auto rounded-xl bg-popover p-5 text-popover-foreground shadow-lg max-sm:rounded-b-none sm:right-4 sm:bottom-4',
        className,
      )}
      {...props}
    >
      <h2 className="font-semibold text-base">{title}</h2>
      <p className="mt-1.5 text-muted-foreground">{text}</p>
      {picking && (
        <ul className="mt-4 grid gap-3">
          {purposes.map((p) => (
            <li key={p.id}>
              {/* biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control */}
              <label className="flex cursor-pointer items-start gap-3">
                <Checkbox
                  checked={picked[p.id] ?? false}
                  onCheckedChange={(yes) => setPicked({ ...picked, [p.id]: yes })}
                  className="mt-0.5"
                />
                <span>
                  <span className="font-medium">{p.name}</span>
                  <span className="block text-muted-foreground">{p.text}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => answer(all(false))}>
          No
        </Button>
        <Button variant="secondary" onClick={() => answer(all(true))}>
          Yes{purposes.length > 1 && ', to all'}
        </Button>
      </div>
      {purposes.length > 0 && (
        <Button
          variant="link"
          size="sm"
          className="mt-3"
          onClick={() => (picking ? answer({ ...all(false), ...picked }) : setPicking(true))}
        >
          {picking ? 'Save what is ticked' : 'What for, and choose one by one'}
        </Button>
      )}
      {place === 'page' && (
        <p role="status" className="mt-3 empty:hidden">
          {kept &&
            `Saved. You said ${
              purposes
                .filter((p) => kept[p.id])
                .map((p) => `yes to "${p.name}"`)
                .join(' and ') || 'no'
            }.`}
        </p>
      )}
    </section>
  )
}
