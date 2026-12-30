'use client'

import { type ReactNode, useId, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface Invitation {
  /** What they are asked into. */
  place: string
  /** A picture or mark of the place. Its initials when left out. */
  mark?: ReactNode
  /** Who asked. */
  from: string
  /** The address it was sent to. */
  email: string
  role: string
  /** What the role lets them do, in one sentence. */
  about?: string
  /** ISO time. */
  expires: string
  /** `used`: accepted before. `withdrawn`: taken back by the team. */
  state?: 'open' | 'used' | 'withdrawn'
}

/** What this person can do with this invitation, in this account, at this moment. */
export function inviteState(invite: Invitation, account: string | undefined, now: number) {
  if (invite.state === 'withdrawn') return 'withdrawn' as const
  if (invite.state === 'used') return 'used' as const
  if (Date.parse(invite.expires) <= now) return 'expired' as const
  if (!account) return 'signed-out' as const
  return account.toLowerCase() === invite.email.toLowerCase()
    ? ('ready' as const)
    : ('wrong-account' as const)
}

export interface InviteAcceptProps {
  invite: Invitation
  /** The address of the account that is signed in, if any. */
  account?: string
  now?: number
  /** Return a sentence to show it as a problem. */
  onAccept: () => Promise<string | undefined>
  onDecline: () => Promise<unknown>
  /** Goes to sign-in or sign-up with the invited address filled in. */
  onSignIn: () => void
  /** Asks the sender for a fresh invitation, to the account that is signed in or else the invited address. */
  onAskAgain: (email: string) => Promise<unknown>
  /** The way into the place, for someone who is in already. */
  enter?: ReactNode
  className?: string
}

/** The page behind the link in an invitation. It says who, where and as what, and handles the wrong account. */
export function InviteAccept({
  invite,
  account,
  now: given,
  onAccept,
  onDecline,
  onSignIn,
  onAskAgain,
  enter,
  className,
}: InviteAcceptProps) {
  const id = useId()
  const [busy, setBusy] = useState<'accept' | 'decline' | 'ask'>()
  const [problem, setProblem] = useState('')
  const [asked, setAsked] = useState(false)
  const [declined, setDeclined] = useState(false)
  const now = useNow(given === undefined ? undefined : new Date(given))
  // Nobody is told that it is too late before the time is known.
  const state = inviteState(invite, account, now ? +now : 0)
  const until = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long' }).format(
    new Date(invite.expires),
  )

  async function run(what: 'accept' | 'decline' | 'ask', job: () => Promise<string | undefined>) {
    if (busy) return
    setBusy(what)
    setProblem('')
    try {
      setProblem((await job()) ?? '')
    } catch {
      setProblem('That did not reach us. Check your connection and try again.')
    }
    setBusy(undefined)
  }

  const title = declined
    ? 'You said no'
    : {
        ready: `Join ${invite.place}`,
        'signed-out': `Join ${invite.place}`,
        'wrong-account': 'This invitation is for another address',
        expired: 'This invitation has run out',
        used: `You are in ${invite.place} already`,
        withdrawn: 'This invitation was taken back',
      }[state]

  const ask = asked ? (
    <p role="status" className="text-sm">
      {invite.from} has been asked. A new link comes to{' '}
      {(state === 'wrong-account' && account) || invite.email}.
    </p>
  ) : (
    <Button
      variant={state === 'expired' ? 'primary' : 'secondary'}
      size="lg"
      className="w-full"
      loading={busy === 'ask'}
      onClick={() =>
        run('ask', async () => {
          await onAskAgain((state === 'wrong-account' && account) || invite.email)
          setAsked(true)
          return undefined
        })
      }
    >
      {state === 'expired' ? `Ask ${invite.from} for a new one` : 'Ask to use this account'}
    </Button>
  )

  return (
    <section
      data-slot="invite-accept"
      data-state={declined ? 'declined' : state}
      aria-labelledby={id}
      className={cn('grid w-full max-w-sm gap-6', className)}
    >
      <div className="grid gap-4">
        {invite.mark ?? <Avatar name={invite.place} size="lg" />}
        <div className="grid gap-1.5">
          <h1 id={id} className="wrap-break-word type-display text-3xl">
            {title}
          </h1>
          <p className="wrap-break-word text-muted-foreground">
            {declined ? (
              <>Nothing was shared, and {invite.from} can see that you declined. You can close this page.</>
            ) : state === 'ready' || state === 'signed-out' ? (
              <>
                {invite.from} invited you as {invite.role}.{invite.about && ` ${invite.about}`}
              </>
            ) : state === 'wrong-account' ? (
              <>
                {invite.from} sent it to <strong className="text-foreground">{invite.email}</strong>. You are
                signed in as <strong className="text-foreground">{account}</strong>.
              </>
            ) : state === 'expired' ? (
              <>
                {invite.from} invited you to {invite.place}. The link worked until {until}.
              </>
            ) : state === 'used' ? (
              <>This link did its work. You do not need it again.</>
            ) : (
              <>
                Someone at {invite.place} withdrew it. If that surprises you, write to {invite.from}.
              </>
            )}
          </p>
        </div>
      </div>

      {problem && (
        <Alert variant="destructive" role="alert">
          {problem}
        </Alert>
      )}

      {!declined && (
        <div className="grid gap-3">
          {state === 'ready' && (
            <>
              <Button
                size="lg"
                className="w-full"
                loading={busy === 'accept'}
                disabled={busy === 'decline'}
                onClick={() => run('accept', onAccept)}
              >
                Accept and join
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                loading={busy === 'decline'}
                disabled={busy === 'accept'}
                onClick={() =>
                  run('decline', async () => {
                    await onDecline()
                    setDeclined(true)
                    return undefined
                  })
                }
              >
                No, thank you
              </Button>
              <p className="wrap-break-word text-muted-foreground text-sm">
                You join as {account}. The link works until {until}.
              </p>
            </>
          )}
          {state === 'signed-out' && (
            <>
              <Button size="lg" className="w-full" onClick={onSignIn}>
                Go on as {invite.email.length > 28 ? 'the invited address' : invite.email}
              </Button>
              <p className="wrap-break-word text-muted-foreground text-sm">
                You sign in first, or make an account with this address. The link works until {until}.
              </p>
            </>
          )}
          {state === 'wrong-account' && (
            <>
              <Button size="lg" className="w-full" onClick={onSignIn}>
                Switch account
              </Button>
              {ask}
            </>
          )}
          {state === 'expired' && ask}
          {state === 'used' && enter}
        </div>
      )}
    </section>
  )
}
