'use client'

import { FingerprintIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export interface Passkey {
  id: string
  /** What the person calls it: "Work laptop". */
  name: string
  /** In words: "Added on 3 March". */
  added: string
  /** In words: "Used today". */
  used?: string
  /** Kept in step between the person's devices, by a password manager or the system. */
  synced?: boolean
}

/** Turns what the browser throws into what to do. `undefined` when the person closed the window themselves. */
export function passkeyProblem(error: unknown) {
  const name = error instanceof Error ? error.name : ''
  if (name === 'NotAllowedError' || name === 'AbortError') return undefined
  if (name === 'InvalidStateError') return 'This device already has a passkey for your account. Use that one.'
  if (name === 'NotSupportedError')
    return 'This device cannot make a passkey. Try your phone or a security key.'
  if (name === 'SecurityError')
    return 'Passkeys only work on the real address of this site. Check the address bar.'
  return 'The passkey was not saved. Check your connection and try again.'
}

/** Whether taking this one away would leave no way in. */
export const isLastWayIn = (keys: readonly Passkey[], otherWays: boolean) => keys.length <= 1 && !otherWays

export interface PasskeySetupProps {
  passkeys: Passkey[]
  /** Calls `navigator.credentials.create` with the options of your server, and saves the result. */
  onCreate: () => Promise<unknown>
  onRename: (id: string, name: string) => void
  onRemove: (id: string) => Promise<unknown>
  /** Whether the person can still get in without a passkey, with a password or a code by email. */
  otherWays?: boolean
  /** Asked from the browser when left out. */
  supported?: boolean
  className?: string
}

/** Signing in with a face, a finger or the screen lock: making a passkey, and looking after the ones there are. */
export function PasskeySetup({
  passkeys,
  onCreate,
  onRename,
  onRemove,
  otherWays = true,
  supported,
  className,
}: PasskeySetupProps) {
  const [able, setAble] = useState(supported ?? true)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [editing, setEditing] = useState<string>()
  const [leaving, setLeaving] = useState<Passkey>()
  const [asking, setAsking] = useState(false)
  const [removing, setRemoving] = useState(false)
  const last = isLastWayIn(passkeys, otherWays)

  useEffect(() => {
    if (supported === undefined) setAble('PublicKeyCredential' in window)
  }, [supported])

  async function create() {
    setBusy(true)
    setProblem('')
    try {
      await onCreate()
    } catch (error) {
      setProblem(passkeyProblem(error) ?? '')
    }
    setBusy(false)
  }

  return (
    <section
      data-slot="passkey-setup"
      aria-label="Passkeys"
      className={cn('@container grid w-full max-w-2xl gap-5', className)}
    >
      <div className="grid gap-1">
        <h2 className="font-semibold text-lg">
          {passkeys.length ? 'Passkeys' : 'Sign in with your face, finger or screen lock'}
        </h2>
        <p className="max-w-[60ch] text-muted-foreground text-sm">
          {passkeys.length
            ? 'Each of these signs you in without a password. Remove the ones on devices you no longer have.'
            : 'A passkey replaces the password on this device. There is nothing to remember, and nothing a fake site could steal. Your face or finger never leaves the device.'}
        </p>
      </div>

      {passkeys.length > 0 && (
        <ul className="divide-y divide-border border-y">
          {passkeys.map((key) => (
            <li key={key.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-sm">
              {editing === key.id ? (
                <form
                  className="flex min-w-0 flex-1 gap-2"
                  onSubmit={(event) => {
                    event.preventDefault()
                    const name = String(new FormData(event.currentTarget).get('name')).trim()
                    if (name) onRename(key.id, name)
                    setEditing(undefined)
                  }}
                >
                  <Input
                    autoFocus
                    name="name"
                    aria-label={`New name for ${key.name}`}
                    defaultValue={key.name}
                    maxLength={60}
                    onKeyDown={(event) => event.key === 'Escape' && setEditing(undefined)}
                  />
                  <Button type="submit" variant="secondary">
                    Save
                  </Button>
                </form>
              ) : (
                <>
                  <div className="grid min-w-0 flex-1 basis-52 gap-0.5">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-medium" title={key.name}>
                        {key.name}
                      </span>
                      {key.synced && <Badge>On all your devices</Badge>}
                    </span>
                    <span className="text-muted-foreground">
                      {key.added}
                      {key.used && `. ${key.used}`}
                    </span>
                  </div>
                  <div className="-ml-2.5 flex gap-1 @lg:ml-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Rename ${key.name}`}
                      onClick={() => setEditing(key.id)}
                    >
                      Rename
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${key.name}`}
                      disabled={last}
                      onClick={() => {
                        setLeaving(key)
                        setAsking(true)
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {last && passkeys.length === 1 && (
        <p className="text-muted-foreground text-sm">
          This is your only way in, so it cannot be removed. Add another passkey or a password first.
        </p>
      )}
      {problem && (
        <Alert variant="destructive" role="alert">
          {problem}
        </Alert>
      )}
      {able ? (
        <Button
          className="justify-self-start"
          variant={passkeys.length ? 'outline' : 'primary'}
          loading={busy}
          onClick={create}
        >
          <FingerprintIcon /> {passkeys.length ? 'Add a passkey' : 'Make a passkey'}
        </Button>
      ) : (
        <Alert>
          This browser cannot make passkeys. Open this page on a phone or in a newer browser. Your other ways
          to sign in stay as they are.
        </Alert>
      )}

      <AlertDialog open={asking} onOpenChange={(next) => !removing && setAsking(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove “{leaving?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              It no longer signs you in here. The device may still offer it: delete it there too, in its
              password settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="secondary" disabled={removing} />}>
              Keep it
            </AlertDialogClose>
            <Button
              variant="destructive"
              loading={removing}
              onClick={async () => {
                if (!leaving) return
                setRemoving(true)
                try {
                  await onRemove(leaving.id)
                } catch {
                  setProblem(`“${leaving.name}” was not removed. Check your connection and try again.`)
                }
                setRemoving(false)
                setAsking(false)
              }}
            >
              Remove passkey
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
