'use client'

import { DotsThreeIcon, EnvelopeSimpleIcon, UserPlusIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'

export interface Member {
  id: string
  /** Leave it out while the invitation is open. */
  name?: string
  email: string
  avatar?: string
  role: string
  /** `pending`: invited and not here yet. */
  status: 'active' | 'pending'
  /** "Today", "3 weeks ago", or when the invitation was sent. */
  seen: string
  you?: boolean
  /** Why the role cannot change, such as being the only owner. */
  locked?: string
}

export interface Role {
  value: string
  label: string
  /** What they can do, in one sentence. */
  about: string
}

export interface MembersProps {
  members: Member[]
  roles: Role[]
  /** Return a sentence to show it as a problem. */
  onInvite: (emails: string[], role: string) => Promise<unknown>
  onRole: (id: string, role: string) => void
  onRemove: (id: string) => void
  onResend: (id: string) => void
  title?: string
  /** What the invited people get. Say how long the link works only if you know it. */
  inviteNote?: string
  /** Such as "4 of 10 seats used". */
  note?: ReactNode
  className?: string
}

const ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function Invite({ roles, onInvite, inviteNote }: Pick<MembersProps, 'roles' | 'onInvite' | 'inviteNote'>) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [role, setRole] = useState(roles.at(-1)?.value ?? '')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const emails = [...new Set(text.split(/[\s,;]+/).filter(Boolean))]

  async function send() {
    const bad = emails.filter((e) => !ADDRESS.test(e))
    if (!emails.length) return setProblem('Enter at least one address.')
    if (bad.length) return setProblem(`Check “${bad.join('”, “')}”. An address needs an @ and an ending.`)
    setBusy(true)
    try {
      const answer = await onInvite(emails, role)
      if (typeof answer === 'string') return setProblem(answer)
      setText('')
      setOpen(false)
    } catch {
      setProblem('The invitations were not sent. Check the connection and send them again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <UserPlusIcon weight="bold" /> Invite people
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite people</DialogTitle>
          <DialogDescription>{inviteNote}</DialogDescription>
        </DialogHeader>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <Field invalid={Boolean(problem)}>
            <FieldLabel>Email addresses</FieldLabel>
            <Textarea
              rows={2}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setProblem('')
              }}
              placeholder="ada@example.com, lin@example.com"
            />
            {problem ? (
              <FieldError match>{problem}</FieldError>
            ) : (
              <FieldDescription>Separate them with commas, spaces or new lines.</FieldDescription>
            )}
          </Field>
          <Field>
            <FieldLabel>Role</FieldLabel>
            <Select items={roles} value={role} onValueChange={(next) => setRole(next as string)}>
              <SelectTrigger />
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>{roles.find((r) => r.value === role)?.about}</FieldDescription>
          </Field>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Button type="submit" loading={busy}>
              {emails.length > 1 ? `Send ${emails.length} invitations` : 'Send invitation'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Who has access and what they may do. Open invitations are in the same list, so nobody is asked twice. */
export function Members({
  members,
  roles,
  onInvite,
  onRole,
  onRemove,
  onResend,
  title = 'People',
  inviteNote = 'They get an email with a link to join.',
  note,
  className,
}: MembersProps) {
  return (
    <section data-slot="members" aria-label={title} className={cn('@container w-full min-w-0', className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-3">
        <h2 className="font-semibold text-base">{title}</h2>
        {note && <p className="text-muted-foreground text-sm">{note}</p>}
        <div className="ml-auto">
          <Invite roles={roles} onInvite={onInvite} inviteNote={inviteNote} />
        </div>
      </div>
      <Table aria-label={title} className="table-fixed border-t">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-0">Name</TableHead>
            <TableHead className="w-34 @xl:w-44">Role</TableHead>
            <TableHead className="hidden w-40 @2xl:table-cell">Last here</TableHead>
            <TableHead className="w-11 pr-0">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => {
            const pending = m.status === 'pending'
            const who = m.name ?? m.email
            return (
              <TableRow key={m.id} className="[tbody>&]:hover:*:bg-transparent">
                <TableCell className="pl-0">
                  <div className="flex items-center gap-3">
                    {pending ? (
                      <span
                        aria-hidden
                        className="hidden size-8 shrink-0 place-items-center rounded-full border border-input border-dashed text-muted-foreground @sm:grid"
                      >
                        <EnvelopeSimpleIcon className="size-4" />
                      </span>
                    ) : (
                      <Avatar name={who} src={m.avatar} size="sm" className="hidden @sm:inline-flex" />
                    )}
                    <div className="grid min-w-0">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className={cn('truncate', !pending && 'font-medium')} title={who}>
                          {who}
                        </span>
                        {m.you && <Badge>You</Badge>}
                      </span>
                      <span className="truncate text-muted-foreground text-xs" title={m.email}>
                        {pending ? m.seen : m.email}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Select
                    items={roles}
                    value={m.role}
                    disabled={Boolean(m.locked)}
                    onValueChange={(next) => onRole(m.id, next as string)}
                  >
                    <SelectTrigger
                      aria-label={`Role of ${who}`}
                      title={m.locked}
                      className="-ml-2 h-control-sm w-auto border-transparent bg-transparent pr-1.5 pl-2 data-disabled:bg-transparent"
                    />
                    <SelectContent className="max-w-72">
                      {roles.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {m.locked && <p className="text-muted-foreground text-xs">{m.locked}</p>}
                </TableCell>
                <TableCell className="hidden text-muted-foreground @2xl:table-cell">
                  {pending ? <Badge variant="warning">Invited</Badge> : m.seen}
                </TableCell>
                <TableCell className="pr-0 text-right">
                  {!m.locked && (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${who}`} />}
                      >
                        <DotsThreeIcon weight="bold" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {pending && (
                          <>
                            <DropdownMenuItem onClick={() => onResend(m.id)}>Send again</DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem variant="destructive" onClick={() => onRemove(m.id)}>
                          {pending ? 'Withdraw invitation' : m.you ? 'Leave' : 'Remove'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </section>
  )
}
