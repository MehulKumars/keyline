'use client'

import { GlobeSimpleIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { type ReactElement, useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

export interface SharePerson {
  id: string
  name?: string
  email: string
  avatar?: string
  /** A role value, or `owner`, which cannot be changed here. */
  role: string
  /** Invited and has not opened it yet. */
  pending?: boolean
}

export interface ShareRole {
  value: string
  /** Words that follow a name: "Can view", "Can edit". */
  label: string
}

export interface ShareLink {
  on: boolean
  role: string
  /** Days it works. `null` is until it is switched off. */
  days: number | null
}

const ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Splits typed or pasted addresses into those to invite, those already here and those that are no address. */
export function sortAddresses(text: string, people: readonly SharePerson[]) {
  const here = new Set(people.map((p) => p.email.toLowerCase()))
  const all = [
    ...new Set(
      text
        .toLowerCase()
        .split(/[\s,;]+/)
        .filter(Boolean),
    ),
  ]
  return {
    fresh: all.filter((a) => ADDRESS.test(a) && !here.has(a)),
    known: all.filter((a) => here.has(a)),
    wrong: all.filter((a) => !ADDRESS.test(a)),
  }
}

/** Who can get in right now, as one sentence. */
export function shareSummary(people: readonly SharePerson[], link: ShareLink, roles: readonly ShareRole[]) {
  if (link.on) {
    const role = roles.find((r) => r.value === link.role)?.label.toLowerCase() ?? link.role
    const span = link.days ? ` for ${link.days} ${link.days === 1 ? 'day' : 'days'}` : ''
    return `Anyone with the link ${role}${span}.`
  }
  const others = people.length - 1
  return others < 1
    ? 'Off. Only you can open it.'
    : `Off. Only you and ${others} ${others === 1 ? 'other' : 'others'} can open it.`
}

const LIFETIMES = [
  { value: 1, label: 'One day' },
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: null, label: 'Until switched off' },
]

export interface ShareDialogProps {
  /** What is shared, by name. */
  subject: string
  people: SharePerson[]
  /** Least first: the first one is what new people get unless someone picks more. */
  roles: ShareRole[]
  url: string
  link: ShareLink
  onLink: (link: ShareLink) => void
  /** Return a sentence to show it as a problem. */
  onInvite: (emails: string[], role: string) => Promise<string | undefined>
  onRole: (id: string, role: string) => void
  onRemove: (id: string) => void
  /** Why links are not allowed here, such as a rule of the workspace. */
  linkLocked?: string
  /** The button that opens it. */
  trigger?: ReactElement
  defaultOpen?: boolean
}

/** People first, then the link, because a link is the one that gets away. Every change applies at once. */
export function ShareDialog({
  subject,
  people,
  roles,
  url,
  link,
  onLink,
  onInvite,
  onRole,
  onRemove,
  linkLocked,
  trigger = <Button>Share</Button>,
  defaultOpen,
}: ShareDialogProps) {
  const [text, setText] = useState('')
  const [role, setRole] = useState(roles[0]?.value ?? '')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const linkOn = link.on && !linkLocked

  async function invite() {
    const { fresh, known, wrong } = sortAddresses(text, people)
    if (wrong.length) return setProblem(`“${wrong[0]}” is not an address. It needs an @ and an ending.`)
    if (!fresh.length)
      return setProblem(
        known.length ? `${known[0]} is already in the list below.` : 'Enter an address first.',
      )
    setBusy(true)
    let answer: string | undefined
    try {
      answer = await onInvite(fresh, role)
    } catch {
      answer = 'The invitation was not sent. Check your connection and try again.'
    }
    setBusy(false)
    setProblem(answer ?? '')
    if (!answer) setText('')
  }

  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent data-slot="share-dialog" className="max-w-lg grid-cols-[minmax(0,1fr)]">
        <DialogHeader>
          <DialogTitle className="wrap-break-word">Share “{subject}”</DialogTitle>
        </DialogHeader>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (!busy) invite()
          }}
        >
          <Field invalid={Boolean(problem)}>
            <FieldLabel>Invite by email</FieldLabel>
            <div className="flex flex-wrap gap-2">
              <Input
                className="flex-1 basis-52"
                value={text}
                inputMode="email"
                autoComplete="off"
                placeholder="ravi@example.com"
                onValueChange={(next) => {
                  setText(next)
                  setProblem('')
                }}
              />
              <Select items={roles} value={role} onValueChange={(next) => setRole(next as string)}>
                <SelectTrigger aria-label="What they may do" className="w-36 min-w-36 flex-1 sm:flex-none" />
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="submit" loading={busy}>
                Invite
              </Button>
            </div>
            {problem && <FieldError match>{problem}</FieldError>}
          </Field>
        </form>

        <ul aria-label="People with access" className="grid max-h-64 overflow-y-auto">
          {people.map((p) => {
            const who = p.name ?? p.email
            return (
              <li key={p.id} className="flex min-w-0 items-center gap-3 py-1.5 text-sm">
                <Avatar name={who} src={p.avatar} size="sm" />
                <span className="grid min-w-0 flex-1">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-medium" title={who}>
                      {who}
                    </span>
                    {p.pending && <Badge>Invited</Badge>}
                  </span>
                  {p.name && (
                    <span className="truncate text-muted-foreground text-xs" title={p.email}>
                      {p.email}
                    </span>
                  )}
                </span>
                {p.role === 'owner' ? (
                  <span className="pr-2.5 text-muted-foreground">Owner</span>
                ) : (
                  <Select
                    items={[...roles, { value: 'remove', label: 'Remove' }]}
                    value={p.role}
                    onValueChange={(next) =>
                      next === 'remove' ? onRemove(p.id) : onRole(p.id, next as string)
                    }
                  >
                    <SelectTrigger
                      aria-label={`What ${who} may do`}
                      className="h-control-sm w-auto shrink-0 border-transparent bg-transparent pr-1.5 pl-2"
                    />
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                      <SelectSeparator />
                      <SelectItem value="remove" className="text-destructive-text">
                        Remove
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </li>
            )
          })}
        </ul>

        <div className="grid gap-4 border-t pt-5">
          <Field disabled={Boolean(linkLocked)}>
            <div className="flex items-center justify-between gap-4">
              <FieldLabel className="w-auto justify-start">
                <span className="flex items-center gap-2 [&_svg]:size-4">
                  {linkOn ? <GlobeSimpleIcon aria-hidden /> : <LockSimpleIcon aria-hidden />}
                  Link that opens for anyone
                </span>
              </FieldLabel>
              <Switch checked={linkOn} onCheckedChange={(on) => onLink({ ...link, on })} />
            </div>
            <FieldDescription aria-live="polite">
              {linkLocked ?? shareSummary(people, link, roles)}
            </FieldDescription>
          </Field>
          {linkOn && (
            <>
              <div className="flex gap-2">
                <Input
                  readOnly
                  aria-label="Link"
                  value={url}
                  onFocus={(event) => event.currentTarget.select()}
                  className="bg-sunken"
                />
                <CopyButton value={url} label="Copy the link" variant="outline" size="icon" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel>People with it</FieldLabel>
                  <Select
                    items={roles}
                    value={link.role}
                    onValueChange={(next) => onLink({ ...link, role: next as string })}
                  >
                    <SelectTrigger />
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>It works for</FieldLabel>
                  <Select
                    items={LIFETIMES}
                    value={link.days}
                    onValueChange={(next) => onLink({ ...link, days: next as number | null })}
                  >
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
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
