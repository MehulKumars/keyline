'use client'

import { type ReactNode, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

/** Keeps edits apart from what is saved, and knows which settings differ. */
export function useDraft<T extends object>(saved: T) {
  const [edits, setEdits] = useState<Partial<T>>({})
  const draft = { ...saved, ...edits }
  const changed = (Object.keys(edits) as (keyof T)[]).filter(
    (k) => JSON.stringify(edits[k]) !== JSON.stringify(saved[k]),
  )
  return {
    draft,
    changed,
    set: <K extends keyof T>(key: K, value: T[K]) => setEdits((now) => ({ ...now, [key]: value })),
    reset: () => setEdits({}),
  }
}

export interface SettingsFormProps {
  /** How many settings differ from what is saved. The bar shows from 1. */
  changes: number
  /** Return a sentence to show it as a problem. */
  onSave: () => Promise<string | undefined>
  onDiscard: () => void
  children: ReactNode
  className?: string
}

/** Holds SettingsSections. The bar with Save appears only when there is something to save. */
export function SettingsForm({ changes, onSave, onDiscard, children, className }: SettingsFormProps) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()
  const dirty = changes > 0

  // The browser asks before closing the tab with unsaved work.
  useEffect(() => {
    if (!dirty) return
    const ask = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [dirty])

  return (
    <form
      data-slot="settings-form"
      className={cn('relative w-full', className)}
      onSubmit={async (event) => {
        event.preventDefault()
        if (!dirty || busy) return
        setBusy(true)
        try {
          setProblem(await onSave())
        } catch {
          setProblem('Not saved. Check the connection and save again.')
        } finally {
          setBusy(false)
        }
      }}
    >
      <div className="divide-y divide-border">{children}</div>
      <section
        aria-label="Unsaved changes"
        inert={!dirty}
        className={cn(
          'sticky bottom-4 z-20 mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-popover py-2 pr-2 pl-4 text-popover-foreground text-sm shadow-md',
          'transition-[opacity,translate] duration-base ease-out motion-reduce:translate-none',
          !dirty && 'pointer-events-none translate-y-2 opacity-0 duration-press',
        )}
      >
        <p role="status" className={cn('min-w-0 flex-1', problem && 'text-destructive-text')}>
          {problem ?? (dirty ? `${changes} unsaved ${changes === 1 ? 'change' : 'changes'}` : '')}
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => {
              setProblem(undefined)
              onDiscard()
            }}
          >
            Discard
          </Button>
          <Button size="sm" type="submit" loading={busy}>
            Save changes
          </Button>
        </div>
      </section>
    </form>
  )
}

/** One topic: what it is about on the left, its controls on the right. */
export function SettingsSection({
  title,
  description,
  children,
  id,
  className,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
  /** For links from a menu beside the page. */
  id?: string
  className?: string
}) {
  return (
    <section
      id={id}
      data-slot="settings-section"
      aria-label={title}
      className={cn('@container scroll-mt-6 py-8 first:pt-0', className)}
    >
      <div className="grid gap-x-12 gap-y-5 @2xl:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="grid content-start gap-1">
          <h2 className="font-semibold text-base">{title}</h2>
          {description && <p className="text-muted-foreground text-sm">{description}</p>}
        </div>
        <div className="grid min-w-0 max-w-xl content-start gap-5">{children}</div>
      </div>
    </section>
  )
}

/** One switch or small choice with its words before it. Bigger controls go in a Field. */
export function SettingsRow({
  label,
  description,
  children,
  htmlFor,
  className,
}: {
  label: ReactNode
  description?: ReactNode
  children: ReactNode
  /** Id of the control, so the words are clickable too. */
  htmlFor?: string
  className?: string
}) {
  return (
    <div data-slot="settings-row" className={cn('flex items-start justify-between gap-6 text-sm', className)}>
      <div className="grid min-w-0 gap-0.5">
        <label htmlFor={htmlFor} className="font-medium">
          {label}
        </label>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      <div className="flex min-h-[1lh] shrink-0 items-center">{children}</div>
    </div>
  )
}
