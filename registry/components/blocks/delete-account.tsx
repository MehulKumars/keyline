'use client'

import { DownloadSimpleIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useState } from 'react'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'

/** Something in the way, such as being the only owner of a team. */
export interface DeleteBlocker {
  id: string
  title: string
  /** The button or link that solves it. */
  action: ReactNode
}

export interface DeleteAccountProps {
  /** Typed to confirm. */
  account: string
  /** What goes, with real numbers. */
  lost: string[]
  /** What stays, and why: invoices the law asks for, comments in other people's projects. */
  stays?: string[]
  blockers?: DeleteBlocker[]
  /** Days in which signing in brings everything back. */
  graceDays?: number
  /** "2026-06-02", from the server. */
  today: string
  /** Prepares a copy of everything. Return what the person should expect, such as "Sent to your address". */
  onExport: () => Promise<string>
  /** Return a sentence to show it as a problem. */
  onDelete: () => Promise<string | undefined>
  /** Takes it back during the grace period. */
  onKeep: () => Promise<unknown>
  /** The day it goes for good, when deleting was asked for before. */
  scheduledFor?: string
  className?: string
}

/** The day everything goes for good, as "2026-07-02". */
export function deletionDay(today: string, graceDays: number) {
  return new Date(Date.parse(today) + graceDays * 86_400_000).toISOString().slice(0, 10)
}

/** Capitals and stray spaces do not matter. The rest does. */
export const sameAccount = (typed: string, account: string) =>
  typed.trim().toLowerCase() === account.trim().toLowerCase()

const say = (day: string) =>
  new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(day),
  )

/** Leaving, in an honest order: a copy first, then what goes and what stays, then the way back. */
export function DeleteAccount({
  account,
  lost,
  stays = [],
  blockers = [],
  graceDays = 30,
  today,
  onExport,
  onDelete,
  onKeep,
  scheduledFor,
  className,
}: DeleteAccountProps) {
  const id = useId()
  const [typed, setTyped] = useState('')
  const [exporting, setExporting] = useState(false)
  const [exported, setExported] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [asked, setAsked] = useState(scheduledFor)
  const day = asked ?? deletionDay(today, graceDays)
  const ready = sameAccount(typed, account)

  async function attempt(job: () => Promise<string | undefined>) {
    if (busy) return
    setBusy(true)
    setProblem('')
    try {
      setProblem((await job()) ?? '')
    } catch {
      setProblem('That did not reach us, so nothing changed. Check your connection and try again.')
    }
    setBusy(false)
  }

  if (asked)
    return (
      <section
        data-slot="delete-account"
        aria-label="Delete account"
        className={cn('@container w-full max-w-2xl', className)}
      >
        <div className="grid justify-items-start gap-4">
          <div className="grid gap-1.5" role="status">
            <h2 className="font-semibold text-lg">Your account goes on {say(day)}</h2>
            <p className="max-w-[60ch] text-muted-foreground text-sm">
              Until then nobody else can see it and nothing is charged. Keep it, and everything is back as it
              was. After that day we cannot bring it back.
            </p>
          </div>
          {problem && (
            <Alert variant="destructive" role="alert">
              {problem}
            </Alert>
          )}
          <Button
            loading={busy}
            onClick={() =>
              attempt(async () => {
                await onKeep()
                setAsked(undefined)
                setTyped('')
                return undefined
              })
            }
          >
            Keep my account
          </Button>
        </div>
      </section>
    )

  return (
    <section
      data-slot="delete-account"
      aria-labelledby={`${id}-title`}
      className={cn('@container w-full max-w-2xl', className)}
    >
      <div className="grid gap-1 pb-6">
        <h2 id={`${id}-title`} className="font-semibold text-lg">
          Delete your account
        </h2>
        <p className="wrap-break-word text-muted-foreground text-sm">{account}</p>
      </div>

      {blockers.length > 0 && (
        <Alert variant="warning" className="mb-6">
          <AlertTitle>
            {blockers.length === 1 ? 'One thing to settle first' : 'Settle these first'}
          </AlertTitle>
          <ul className="grid gap-3 pt-1">
            {blockers.map((b) => (
              <li key={b.id} className="grid gap-2 @lg:flex @lg:items-center @lg:justify-between">
                <AlertDescription>{b.title}</AlertDescription>
                <AlertActions className="mt-0 shrink-0">{b.action}</AlertActions>
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y py-4 text-sm">
        <div className="grid gap-0.5">
          <h3 className="font-medium">Take a copy with you</h3>
          <p role="status" className="text-muted-foreground">
            {exported || 'Everything below, as files you can open without us.'}
          </p>
        </div>
        <Button
          variant="outline"
          loading={exporting}
          onClick={async () => {
            setExporting(true)
            try {
              setExported(await onExport())
            } catch {
              setExported('The copy was not made. Try again before you delete anything.')
            }
            setExporting(false)
          }}
        >
          <DownloadSimpleIcon /> {exported ? 'Ask again' : 'Get a copy'}
        </Button>
      </div>

      <div className="grid gap-x-10 gap-y-6 py-6 text-sm @lg:grid-cols-2">
        <Lines title="This goes" lines={lost} />
        {stays.length > 0 && <Lines title="This stays" lines={stays} />}
      </div>

      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (!ready || blockers.length) return
          attempt(async () => {
            const answer = await onDelete()
            if (!answer) setAsked(deletionDay(today, graceDays))
            return answer
          })
        }}
      >
        <p className="max-w-[60ch] text-sm">
          You have {graceDays} days to change your mind: sign in before <strong>{say(day)}</strong> and choose
          to keep it.
        </p>
        <div className="grid gap-1.5 text-sm">
          <label htmlFor={`${id}-confirm`} className="wrap-break-word">
            Type <span className="select-all font-semibold">{account}</span> to go on
          </label>
          <Input
            id={`${id}-confirm`}
            className="@lg:max-w-80"
            value={typed}
            onValueChange={setTyped}
            disabled={blockers.length > 0}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        </div>
        {problem && (
          <Alert variant="destructive" role="alert">
            {problem}
          </Alert>
        )}
        <Button
          type="submit"
          variant="destructive"
          className="@lg:justify-self-start"
          loading={busy}
          disabled={!ready || blockers.length > 0}
        >
          Delete account
        </Button>
      </form>
    </section>
  )
}

function Lines({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div>
      <h3 className="pb-1.5 font-medium">{title}</h3>
      <ul className="grid list-disc gap-1 pl-4 marker:text-muted-foreground">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}
