'use client'

import {
  ArchiveIcon,
  ChartBarIcon,
  CheckIcon,
  GearIcon,
  MapTrifoldIcon,
  TrayIcon,
  UsersIcon,
} from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { AppShell } from '@/components/blocks/app-shell'
import { type InboxItem, SplitInbox } from '@/components/blocks/split-inbox'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { Textarea } from '@/components/ui/textarea'
import { Toaster, toast } from '@/components/ui/toast'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { unwired } from '@/lib/unwired'

interface Message {
  who: string
  time: string
  text: string[]
  /** Written by the team. */
  ours?: boolean
}

export interface Conversation {
  id: string
  from: string
  title: string
  time: string
  kind: 'Bug' | 'Question' | 'Idea'
  unread?: boolean
  done?: boolean
  facts: [string, string][]
  messages: Message[]
}

/** Everything the page shows. Replace this object, the layout stays. */
export const inboxContent = {
  product: 'Hexfold',
  you: 'Sofia Lindqvist',
  conversations: [
    {
      id: 'c1',
      from: 'Bram de Wit',
      title: 'Rivers disappear when I print at A2',
      time: '09:24',
      kind: 'Bug',
      unread: true,
      facts: [
        ['Version', '2.8.1, Windows'],
        ['Map', 'Saltmarsh coast, 60 by 40 hexes'],
        ['With us since', 'March 2024'],
      ],
      messages: [
        {
          who: 'Bram de Wit',
          time: 'Today, 09:24',
          text: [
            'Hi! On screen the map is fine, but when I export for A2 all the rivers are gone. Roads are still there.',
            'A3 works. My group plays on Saturday, so I can live with A3 taped together if there is no quick answer.',
          ],
        },
      ],
    },
    {
      id: 'c2',
      from: 'Aoife Byrne',
      title: 'Can two people edit one map?',
      time: '08:51',
      kind: 'Question',
      unread: true,
      facts: [
        ['Version', '2.8.1, browser'],
        ['Maps', '14'],
        ['With us since', 'Last week'],
      ],
      messages: [
        {
          who: 'Aoife Byrne',
          time: 'Today, 08:51',
          text: [
            'My brother and I run a campaign together. Can we both draw on the same map, or do we send files back and forth?',
          ],
        },
      ],
    },
    {
      id: 'c3',
      from: 'Teo Marin',
      title: 'Snow on the north side only',
      time: 'Yesterday',
      kind: 'Idea',
      facts: [
        ['Version', '2.7.4, Mac'],
        ['Maps', '3'],
        ['With us since', 'June 2025'],
      ],
      messages: [
        {
          who: 'Teo Marin',
          time: 'Yesterday, 21:10',
          text: [
            'A brush that puts snow only on slopes that face away from the sun would save me an hour per mountain range.',
          ],
        },
        {
          who: 'Sofia Lindqvist',
          time: 'Yesterday, 21:40',
          ours: true,
          text: [
            'I like it. We already know the slope of each hex, so this is closer than it sounds. I will write when there is something to try.',
          ],
        },
        {
          who: 'Teo Marin',
          time: 'Yesterday, 21:52',
          text: ['Happy to test. I have a very silly glacier for you.'],
        },
      ],
    },
    {
      id: 'c4',
      from: 'Wren Okafor',
      title: 'Licence for a printed book',
      time: 'Yesterday',
      kind: 'Question',
      facts: [
        ['Version', '2.8.0, Mac'],
        ['Maps', '41'],
        ['With us since', '2023'],
      ],
      messages: [
        {
          who: 'Wren Okafor',
          time: 'Yesterday, 14:05',
          text: [
            'I want to put six maps in a small printed adventure, 300 copies. Is that covered, and do I need to name you?',
          ],
        },
      ],
    },
    {
      id: 'c5',
      from: 'Ilse Brandt',
      title: 'Undo jumps back too far',
      time: 'Tuesday',
      kind: 'Bug',
      facts: [
        ['Version', '2.8.1, Linux'],
        ['Maps', '9'],
        ['With us since', 'August 2025'],
      ],
      messages: [
        {
          who: 'Ilse Brandt',
          time: 'Tuesday, 18:30',
          text: ['After painting forest for a while, one undo removes all of it, not the last stroke.'],
        },
      ],
    },
  ] as Conversation[],
}

const TONE = { Bug: 'warning', Question: 'neutral', Idea: 'info' } as const

export interface InboxPageProps {
  content?: typeof inboxContent
  state?: 'ready' | 'loading' | 'empty' | 'error'
  onRetry?: () => void
  /** Sends the reply. Throw when it did not go out, and the text stays in the box. */
  onReply?: (id: string, text: string) => Promise<unknown>
  className?: string
}

/** Mail from the people who use the product. Up and down read, E marks as done, R goes to the reply. */
export function InboxPage({
  content = inboxContent,
  state = 'ready',
  onRetry = () => location.reload(),
  onReply,
  className,
}: InboxPageProps) {
  const [all, setAll] = useState(
    state === 'empty' ? [] : content.conversations.map((c, i) => (i === 0 ? { ...c, unread: false } : c)),
  )
  const [show, setShow] = useState<'open' | 'done'>('open')
  const [selected, setSelected] = useState<string | null>(
    state === 'ready' ? (content.conversations[0]?.id ?? null) : null,
  )
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [found, setFound] = useState(0)
  const [sending, setSending] = useState(false)

  const list = all.filter((c) => Boolean(c.done) === (show === 'done'))
  const open = list.find((c) => c.id === selected)
  const waiting = all.filter((c) => !c.done).length
  const change = (id: string, part: Partial<Conversation>) =>
    setAll((now) => now.map((c) => (c.id === id ? { ...c, ...part } : c)))

  function select(id: string) {
    setSelected(id)
    change(id, { unread: false })
  }

  /** Marks as done and opens the next one, so the hands stay on the keys. */
  function finish(id: string) {
    const at = list.findIndex((c) => c.id === id)
    const next = list[at + 1] ?? list[at - 1]
    const done = show === 'open'
    change(id, { done })
    if (next) select(next.id)
    toast(done ? 'Marked as done' : 'Open again', {
      action: {
        label: 'Undo',
        onClick: () => {
          change(id, { done: !done })
          setSelected(id)
        },
      },
    })
  }

  async function reply(event: FormEvent) {
    event.preventDefault()
    const text = open && draft[open.id]?.trim()
    if (!open || !text || sending) return
    if (!onReply) return toast.error(unwired('InboxPage', 'onReply'))
    setSending(true)
    try {
      await onReply(open.id, text)
    } catch {
      return toast.error(`The reply to ${open.from} was not sent. Your text is still there.`)
    } finally {
      setSending(false)
    }
    change(open.id, {
      messages: [
        ...open.messages,
        { who: content.you, time: 'Just now', ours: true, text: text.split(/\n{2,}/) },
      ],
    })
    setDraft((now) => ({ ...now, [open.id]: '' }))
    toast.success(`Reply sent to ${open.from}`)
  }

  const items: InboxItem[] = list.map((c) => ({
    id: c.id,
    from: c.from,
    title: c.title,
    preview: c.messages.at(-1)?.text[0],
    time: c.time,
    unread: c.unread,
    badge: <Badge variant={TONE[c.kind]}>{c.kind}</Badge>,
  }))

  return (
    <AppShell
      name={content.product}
      mark={<MapTrifoldIcon weight="bold" className="size-5 text-brand-text" />}
      nav={[
        {
          items: [
            {
              id: 'inbox',
              label: 'Inbox',
              icon: <TrayIcon />,
              href: '#inbox',
              count: state === 'ready' ? waiting : undefined,
            },
            { id: 'people', label: 'People', icon: <UsersIcon />, href: '#people' },
            { id: 'numbers', label: 'Numbers', icon: <ChartBarIcon />, href: '#numbers' },
          ],
        },
      ]}
      footerNav={[{ id: 'settings', label: 'Settings', icon: <GearIcon />, href: '#settings' }]}
      current="inbox"
      crumbs={[{ label: 'Inbox', href: '#inbox' }]}
      commands={[
        {
          label: 'Conversations',
          items: all.map((c) => ({
            value: c.id,
            label: c.title,
            icon: <TrayIcon />,
            keywords: [c.from, c.kind],
            onSelect: () => {
              setShow(c.done ? 'done' : 'open')
              select(c.id)
              setFound((n) => n + 1)
            },
          })),
        },
      ]}
      actions={<Avatar name={content.you} size="sm" />}
      scroll="panes"
      className={className}
    >
      {state === 'error' ? (
        <Empty className="m-auto">
          <EmptyTitle as="h2">The inbox did not load</EmptyTitle>
          <EmptyDescription>
            The mail server did not answer. Nothing is lost, new messages wait there until it does.
          </EmptyDescription>
          <EmptyActions>
            <Button variant="outline" onClick={onRetry}>
              Try again
            </Button>
          </EmptyActions>
        </Empty>
      ) : (
        <SplitInbox
          label="Inbox"
          loading={state === 'loading'}
          opened={found}
          items={items}
          selected={open ? selected : null}
          onSelect={select}
          onKey={(event, id) => {
            if (event.key === 'e') finish(id)
            else if (event.key === 'r') document.querySelector<HTMLElement>('[data-reply] textarea')?.focus()
            else return false
            return true
          }}
          toolbar={
            <div className="flex items-center justify-between gap-3">
              <ToggleGroup
                aria-label="Which conversations"
                value={[show]}
                onValueChange={([next]) => {
                  setShow(next as 'open')
                  setSelected(null)
                }}
                className="h-control-sm"
              >
                <ToggleGroupItem value="open">Open</ToggleGroupItem>
                <ToggleGroupItem value="done">Done</ToggleGroupItem>
              </ToggleGroup>
              <p role="status" className="text-muted-foreground text-xs">
                {state === 'loading'
                  ? ''
                  : `${list.length} ${list.length === 1 ? 'conversation' : 'conversations'}`}
              </p>
            </div>
          }
          empty={
            <Empty>
              <EmptyTitle as="h2">
                {show === 'open' ? 'Nothing left to answer' : 'Nothing done yet'}
              </EmptyTitle>
              <EmptyDescription>
                {show === 'open'
                  ? 'New mail to help@hexfold.example arrives here by itself.'
                  : 'Conversations you finish move here.'}
              </EmptyDescription>
            </Empty>
          }
          placeholder={
            list.length > 0 && 'Up and down move through the list. E marks one as done, R starts a reply.'
          }
          detail={
            open && (
              <div className="flex min-h-full flex-col">
                <header className="sticky top-12 z-10 flex min-h-13 items-center gap-3 border-b bg-background px-5 py-2 @3xl:top-0">
                  <h1 className="min-w-0 flex-1 truncate font-semibold text-base" title={open.title}>
                    {open.title}
                  </h1>
                  <Button size="sm" variant="outline" onClick={() => finish(open.id)}>
                    {open.done ? <ArchiveIcon /> : <CheckIcon />}
                    {open.done ? 'Open again' : 'Done'}
                    <Kbd className="max-lg:hidden">E</Kbd>
                  </Button>
                </header>
                <div className="@container flex-1 px-5 py-6">
                  <div className="grid gap-x-10 gap-y-8 @2xl:grid-cols-[minmax(0,1fr)_15rem]">
                    <aside aria-label={`About ${open.from}`} className="@2xl:order-2">
                      <DescriptionList>
                        {open.facts.map(([term, text]) => (
                          <DescriptionItem
                            key={term}
                            term={term}
                            className="grid-cols-[6.5rem_minmax(0,1fr)] gap-3"
                          >
                            {text}
                          </DescriptionItem>
                        ))}
                      </DescriptionList>
                    </aside>
                    <div className="grid min-w-0 content-start gap-8 @2xl:order-1">
                      <ol className="grid gap-7">
                        {open.messages.map((m, i) => (
                          <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3">
                            <Avatar name={m.who} size="sm" />
                            <div className="grid gap-2">
                              <p className="flex min-h-8 flex-wrap items-center gap-x-2.5 text-sm">
                                <span className="font-medium">{m.who}</span>
                                <span className="text-muted-foreground text-xs">{m.time}</span>
                              </p>
                              {m.text.map((p) => (
                                <p key={p} className="wrap-anywhere max-w-[62ch]">
                                  {p}
                                </p>
                              ))}
                            </div>
                          </li>
                        ))}
                      </ol>
                      <form
                        key={open.id}
                        data-reply
                        onSubmit={reply}
                        className="grid gap-2 border-t pt-5 pl-11"
                      >
                        <Textarea
                          aria-label={`Reply to ${open.from}`}
                          placeholder={`Reply to ${open.from.split(' ')[0]}`}
                          value={draft[open.id] ?? ''}
                          onChange={(event) => setDraft({ ...draft, [open.id]: event.target.value })}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) reply(event)
                          }}
                        />
                        <div className="flex items-center gap-3">
                          <Button
                            size="sm"
                            type="submit"
                            loading={sending}
                            disabled={!draft[open.id]?.trim()}
                          >
                            Send reply
                          </Button>
                          <KbdGroup className="max-sm:hidden pointer-coarse:hidden">
                            <Kbd>Ctrl</Kbd>
                            <Kbd>Enter</Kbd>
                          </KbdGroup>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            )
          }
        />
      )}
      <Toaster />
    </AppShell>
  )
}
