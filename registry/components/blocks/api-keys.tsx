'use client'

import { KeyIcon, PlusIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useState } from 'react'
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
import { Checkbox } from '@/components/ui/checkbox'
import { CopyButton } from '@/components/ui/copy-button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface ApiKey {
  id: string
  name: string
  /** The start and the end, never the whole key: see `maskKey`. */
  hint: string
  scopes: string[]
  /** ISO times. */
  created: string
  lastUsed?: string
  expires?: string
  /** Who made it. */
  by?: string
}

export interface KeyScope {
  value: string
  label: string
  /** What a stranger could do with it. */
  about: string
  /** Marks the ones that change or delete things. */
  writes?: boolean
}

export interface NewKey {
  name: string
  scopes: string[]
  /** Days until it stops working. `null` means never. */
  days: number | null
}

/** Enough to recognise a key, too little to use it: "sk_live_…9f2c". */
export function maskKey(secret: string) {
  const prefix = secret.match(/^(?:[a-z]+_)+/i)?.[0] ?? ''
  return `${prefix}…${secret.length - prefix.length > 12 ? secret.slice(-4) : ''}`
}

const DAY = 86_400_000

/** Whether a key works, and whether anyone should look at it. */
export function keyState({ created, lastUsed, expires }: ApiKey, now = Date.now()) {
  const left = expires ? Math.ceil((Date.parse(expires) - now) / DAY) : undefined
  if (left !== undefined && left <= 0) return { state: 'expired' as const }
  if (left !== undefined && left <= 7) return { state: 'ending' as const, days: left }
  const quiet = Math.floor((now - Date.parse(lastUsed ?? created)) / DAY)
  return quiet >= 90 ? { state: 'unused' as const, days: quiet } : { state: 'fine' as const }
}

const LIFETIMES = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 365, label: 'A year' },
  { value: null, label: 'Never' },
]

export interface ApiKeysProps {
  keys: ApiKey[]
  scopes: KeyScope[]
  /** Makes the key and returns it whole. It is shown once and then forgotten here. */
  onCreate: (key: NewKey) => Promise<string>
  onRevoke: (id: string) => Promise<unknown>
  /** The time now. The reader's own clock without it. */
  now?: number
  title?: string
  note?: ReactNode
  loading?: boolean
  /** Opens the window for a new key at the start. */
  defaultOpen?: boolean
  className?: string
}

/** Keys for programs: what each may do, when it was last used, and a way to stop it. */
export function ApiKeys({
  keys,
  scopes,
  onCreate,
  onRevoke,
  now: given,
  title = 'API keys',
  note = 'A key lets a program act as this workspace. Give each program its own.',
  loading,
  defaultOpen,
  className,
}: ApiKeysProps) {
  const now = useNow(given === undefined ? undefined : new Date(given), 0)
  const [ending, setEnding] = useState<ApiKey>()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const date = (iso: string) =>
    new Intl.DateTimeFormat('en', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(iso))
  return (
    <section
      data-slot="api-keys"
      aria-label={title}
      aria-busy={loading || undefined}
      className={cn('@container w-full min-w-0', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-4">
        <div className="grid gap-0.5">
          <h2 className="font-semibold text-lg">{title}</h2>
          {note && <p className="max-w-[60ch] text-muted-foreground text-sm">{note}</p>}
        </div>
        <CreateKey scopes={scopes} onCreate={onCreate} defaultOpen={defaultOpen} />
      </div>

      {!loading && keys.length === 0 ? (
        <Empty className="border-y">
          <EmptyMedia>
            <KeyIcon />
          </EmptyMedia>
          <EmptyTitle>No keys yet</EmptyTitle>
          <EmptyDescription>
            Make one when a program needs to read or change something here. You see the whole key once.
          </EmptyDescription>
        </Empty>
      ) : (
        <ul className="divide-y divide-border border-y">
          {loading
            ? [0, 1, 2].map((i) => (
                <li key={i} className="grid gap-2 py-4">
                  <Skeleton shape="text" className="max-w-48" />
                  <Skeleton shape="text" className="max-w-72" />
                </li>
              ))
            : keys.map((key) => {
                // A key is fine until the time is known.
                const health = now ? keyState(key, +now) : { state: 'fine' as const }
                return (
                  <li
                    key={key.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-2 py-4 text-sm @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_11rem_auto]"
                  >
                    <div className="grid min-w-0 gap-1">
                      <h3 className="wrap-break-word font-medium">{key.name}</h3>
                      <code className="font-mono text-muted-foreground text-xs">{key.hint}</code>
                    </div>
                    <p className="col-span-2 row-start-2 @3xl:col-span-1 @3xl:row-start-1 @3xl:col-start-2">
                      {key.scopes.map((s) => scopes.find((o) => o.value === s)?.label ?? s).join(', ')}
                    </p>
                    <div className="col-span-2 row-start-3 grid justify-items-start gap-1 text-muted-foreground @3xl:col-span-1 @3xl:col-start-3 @3xl:row-start-1">
                      <span>{key.lastUsed ? `Last used ${date(key.lastUsed)}` : 'Never used'}</span>
                      {health.state === 'expired' ? (
                        <Badge variant="destructive">Stopped working</Badge>
                      ) : health.state === 'ending' ? (
                        <Badge variant="warning">
                          Ends in {health.days} {health.days === 1 ? 'day' : 'days'}
                        </Badge>
                      ) : health.state === 'unused' ? (
                        <Badge>Quiet for {health.days} days</Badge>
                      ) : (
                        <span className="text-xs">
                          {key.expires ? `Ends ${date(key.expires)}` : 'Has no end date'}
                          {key.by && `, made by ${key.by}`}
                        </span>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="col-start-2 row-start-1 @3xl:col-start-4"
                      aria-label={`Revoke ${key.name}`}
                      onClick={() => {
                        setEnding(key)
                        setAsking(true)
                      }}
                    >
                      Revoke
                    </Button>
                  </li>
                )
              })}
        </ul>
      )}

      <AlertDialog open={asking} onOpenChange={(next) => !busy && setAsking(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke “{ending?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Anything that uses it stops working at once, and this key cannot be switched on again.{' '}
              {ending?.lastUsed
                ? `It was last used on ${date(ending.lastUsed)}.`
                : 'It has never been used, so nothing should notice.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="secondary" disabled={busy} />}>
              Keep it
            </AlertDialogClose>
            <Button
              variant="destructive"
              loading={busy}
              onClick={async () => {
                if (!ending) return
                setBusy(true)
                await onRevoke(ending.id)
                setBusy(false)
                setAsking(false)
              }}
            >
              Revoke key
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}

function CreateKey({
  scopes,
  onCreate,
  defaultOpen = false,
}: Pick<ApiKeysProps, 'scopes' | 'onCreate' | 'defaultOpen'>) {
  const id = useId()
  const [open, setOpen] = useState(defaultOpen)
  const [name, setName] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [days, setDays] = useState<number | null>(90)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [secret, setSecret] = useState('')

  function change(next: boolean) {
    // While the key is on screen only the Done button closes the window, so a stray click cannot lose it.
    if (busy || (!next && secret)) return
    setOpen(next)
  }

  function finish() {
    setOpen(false)
    setSecret('')
    setName('')
    setPicked([])
    setTried(false)
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger render={<Button />}>
        <PlusIcon weight="bold" /> New key
      </DialogTrigger>
      <DialogContent showClose={!secret} className="max-w-lg">
        {secret ? (
          <>
            <DialogHeader>
              <DialogTitle>Copy your key now</DialogTitle>
              <DialogDescription>
                This is the only time you see it. We keep a fingerprint, not the key. If it gets lost, revoke
                it and make another.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-start gap-2 rounded-lg border bg-sunken p-3">
              <code className="min-w-0 flex-1 select-all break-all py-1 font-mono text-sm">{secret}</code>
              <CopyButton value={secret} label={`Copy the key for ${name}`} variant="outline" />
            </div>
            <DialogFooter>
              <Button onClick={finish}>I have stored it</Button>
            </DialogFooter>
          </>
        ) : (
          <form
            className="contents"
            onSubmit={async (event) => {
              event.preventDefault()
              setTried(true)
              if (!name.trim() || !picked.length || busy) return
              setBusy(true)
              setFailed(false)
              try {
                setSecret(await onCreate({ name: name.trim(), scopes: picked, days }))
              } catch {
                setFailed(true)
              }
              setBusy(false)
            }}
          >
            <DialogHeader>
              <DialogTitle>New key</DialogTitle>
              <DialogDescription>
                Give it only what the program needs. You can make as many as you like.
              </DialogDescription>
            </DialogHeader>
            {failed && (
              <Alert variant="destructive" role="alert">
                The key was not made. Check your connection and try again.
              </Alert>
            )}
            <Field invalid={tried && !name.trim()}>
              <FieldLabel>What is it for?</FieldLabel>
              <Input value={name} onValueChange={setName} placeholder="Night backup" autoComplete="off" />
              {tried && !name.trim() && (
                <FieldError match>
                  Name the program, so you know later what stops when you revoke it.
                </FieldError>
              )}
            </Field>
            <fieldset aria-describedby={`${id}-problem`}>
              <legend className="pb-1 font-medium text-sm">It may</legend>
              <ul className="divide-y divide-border border-y">
                {scopes.map((scope) => (
                  <li key={scope.value}>
                    {/* biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control */}
                    <label className="flex cursor-pointer items-start gap-3 py-2.5 text-sm">
                      <Checkbox
                        className="mt-0.5"
                        checked={picked.includes(scope.value)}
                        onCheckedChange={(on) =>
                          setPicked((now) =>
                            on ? [...now, scope.value] : now.filter((s) => s !== scope.value),
                          )
                        }
                      />
                      <span className="grid flex-1 gap-0.5">
                        <span className="flex items-center justify-between gap-3 font-medium">
                          {scope.label}
                          {scope.writes && <Badge variant="warning">Makes changes</Badge>}
                        </span>
                        <span className="text-muted-foreground">{scope.about}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <p
                id={`${id}-problem`}
                role="alert"
                className="text-destructive-text text-xs [&:not(:empty)]:pt-1.5"
              >
                {tried && !picked.length && 'Choose at least one thing it may do.'}
              </p>
            </fieldset>
            <Field>
              <FieldLabel>Stops working after</FieldLabel>
              <Select items={LIFETIMES} value={days} onValueChange={(next) => setDays(next as number | null)}>
                <SelectTrigger />
                <SelectContent>
                  {LIFETIMES.map((l) => (
                    <SelectItem key={l.label} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
              <Button type="submit" loading={busy}>
                Make key
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
