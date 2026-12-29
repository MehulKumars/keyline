'use client'

import { ChatCircleIcon, FileTextIcon, NotePencilIcon, XIcon } from '@phosphor-icons/react'
import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { Chat, type ChatMessage, type ChatProps } from '@/components/blocks/chat'
import { Alert, AlertActions, AlertTitle } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

export interface Passage {
  id: string
  /** The document it is from. */
  document: string
  place: string
  /** The words around it, with the quoted part in the middle. */
  before: string
  quote: string
  after: string
}

interface Talk {
  id: string
  title: string
  day: string
  messages: ChatMessage[]
}

const source = (id: string, title: string, from: string) => ({ title, from, href: `#passage-${id}` })

/** Everything the page shows. Replace this object, the layout stays. */
export const chatContent = {
  product: 'Minutes',
  person: 'Judit Farkas',
  greeting: 'What did we decide?',
  about: 'It has read 12 years of minutes from Alder Court housing cooperative, and answers only from them.',
  suggestions: [
    'When was the roof last repaired, and who did it?',
    'What are the rules for bikes in the hallway?',
    'Which decisions from this year are still open?',
  ],
  passages: [
    {
      id: 'p1',
      document: 'General meeting, 14 May 2024',
      place: 'Item 6, page 4',
      before:
        'The board presented three offers for the lift. Mrs Adair asked whether repair was still possible.',
      quote:
        'The meeting decided with 31 votes to 4 to replace the lift in 2026 and to raise the monthly reserve by 9 euros per flat from July.',
      after: 'The board will report on the offers again in the autumn.',
    },
    {
      id: 'p2',
      document: 'Board meeting, 3 October 2025',
      place: 'Item 2, page 1',
      before: 'Two of the three offers have been renewed.',
      quote:
        'The board chose the offer with the shorter closure. The lift will be out of use for five weeks from 2 March 2026.',
      after: 'Mr Okoro will write to residents on the upper floors and ask who needs help with shopping.',
    },
  ] as Passage[],
  talks: [
    {
      id: 't1',
      title: 'Lift replacement',
      day: 'Today',
      messages: [
        { id: '1', role: 'person', text: 'When does the lift get replaced and how long will it be closed?' },
        {
          id: '2',
          role: 'assistant',
          text: 'The lift is replaced from **2 March 2026** and will be out of use for about five weeks [1].\n\nThe decision itself is older: the general meeting of May 2024 voted for it, 31 to 4, and raised the reserve by 9 euros per flat [2].\n\n- Residents on the upper floors get a letter first\n- The minutes do not say who to call with questions',
          sources: [
            source('p2', 'Board meeting, 3 October 2025', 'Item 2'),
            source('p1', 'General meeting, 14 May 2024', 'Item 6'),
          ],
        },
      ],
    },
    {
      id: 't2',
      title: 'Rules for the garden',
      day: 'Today',
      messages: [
        { id: '1', role: 'person', text: 'Can we put up a trampoline in the garden?' },
        {
          id: '2',
          role: 'assistant',
          text: 'The minutes say nothing about trampolines. The closest rule is from 2019: anything taller than 1.5 m needs a yes from the board.\n\nYou could ask for it as an item at the next meeting.',
        },
      ],
    },
    {
      id: 't3',
      title: 'Heating costs since 2021',
      day: 'Last week',
      messages: [
        { id: '1', role: 'person', text: 'How did heating costs change since 2021?' },
        {
          id: '2',
          role: 'assistant',
          text: 'Costs per square metre, as reported each spring:\n\n```per m2\n2021   8.90\n2022  10.40\n2023  17.20\n2024  14.10\n2025  13.60\n```\n\nThe jump in 2023 was explained with the new gas contract.',
        },
      ],
    },
  ] as Talk[],
  waiting: 'Reading the minutes',
  placeholder: 'Ask about a decision',
  footer: 'Check the passage before you rely on an answer.',
  /** What the stand-in answers to anything new. */
  reply:
    'I could not find a decision about that in the minutes. The nearest thing is the lift, which is replaced from 2 March 2026 [1].\n\nTry a year or the name of a room, or ask the board to put it on the list for the next meeting.',
}

export interface ChatPageProps {
  content?: typeof chatContent
  state?: 'ready' | 'loading' | 'empty' | 'error'
  /** Id of a passage that is open beside the answer. */
  defaultPassage?: string
  className?: string
}

function Brand({ name }: { name: string }) {
  const { collapsed } = useSidebar()
  return (
    <>
      {!collapsed && <span className="min-w-0 flex-1 truncate px-1.5 font-semibold text-sm">{name}</span>}
      <SidebarTrigger className={cn('text-muted-foreground max-md:hidden', collapsed && 'mx-auto')} />
    </>
  )
}

/** Asks a pile of documents. A number in the answer opens the passage it came from, beside it. */
export function ChatPage({
  content = chatContent,
  state = 'ready',
  defaultPassage,
  className,
}: ChatPageProps) {
  const [talks, setTalks] = useState<Talk[]>(state === 'empty' ? [] : content.talks)
  const [current, setCurrent] = useState<string | null>(
    state === 'empty' ? null : (content.talks[0]?.id ?? null),
  )
  const [status, setStatus] = useState<ChatProps['status']>('idle')
  // Counts visits, so the chat is rebuilt when another one is opened, but not by the first question.
  const [visit, setVisit] = useState(0)
  const [passage, setPassage] = useState(content.passages.find((p) => p.id === defaultPassage))
  // Where the source has no column of its own it would lie on the answer, so there it opens only when asked for.
  useEffect(() => {
    if (matchMedia('(max-width: 1023px)').matches) setPassage(undefined)
  }, [])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const main = useRef<HTMLElement>(null)
  const talk = talks.find((t) => t.id === current)
  const days = [...new Set(talks.map((t) => t.day))]

  const write = (id: string, messages: ChatMessage[]) =>
    setTalks((now) => now.map((t) => (t.id === id ? { ...t, messages } : t)))

  function stop() {
    clearTimeout(timer.current)
    setStatus('idle')
  }

  // Stands in for a real stream: replace the timers with your own reader.
  function answer(id: string, history: ChatMessage[]) {
    setStatus('waiting')
    write(id, history)
    const words = content.reply.split(/(?<=\s)/)
    const message = { id: `a${Date.now()}`, role: 'assistant' as const }
    const step = (n: number) => {
      setStatus('streaming')
      write(id, [
        ...history,
        {
          ...message,
          text: words.slice(0, n).join(''),
          sources: [source('p2', 'Board meeting, 3 October 2025', 'Item 2')],
        },
      ])
      timer.current = n < words.length ? setTimeout(() => step(n + 2), 45) : setTimeout(stop, 0)
    }
    timer.current = setTimeout(() => step(1), 1100)
  }

  function send(text: string) {
    const message: ChatMessage = { id: `p${Date.now()}`, role: 'person', text }
    if (talk) return answer(talk.id, [...talk.messages, message])
    const id = `t${Date.now()}`
    const title = text.length > 34 ? `${text.slice(0, 32).trimEnd()}…` : text
    setTalks((now) => [{ id, title, day: 'Today', messages: [message] }, ...now])
    setCurrent(id)
    answer(id, [message])
  }

  function open(id: string | null) {
    stop()
    setPassage(undefined)
    setVisit((n) => n + 1)
    setCurrent(id)
    // A new question starts with typing.
    if (id === null) requestAnimationFrame(() => main.current?.querySelector('textarea')?.focus())
  }

  const cite = (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#passage-"]')
    const found = content.passages.find((p) => link?.hash === `#passage-${p.id}`)
    if (!found) return
    event.preventDefault()
    setPassage(found)
  }

  return (
    <SidebarProvider
      className={cn('h-dvh min-h-0 overflow-hidden bg-background', className)}
      storageKey="chat-sidebar"
    >
      <Sidebar label="Conversations" className="md:h-full">
        <SidebarHeader>
          <Brand name={content.product} />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarItem
              icon={<NotePencilIcon />}
              render={<button type="button" />}
              active={current === null}
              onClick={() => open(null)}
            >
              New question
            </SidebarItem>
          </SidebarGroup>
          {state === 'loading' ? (
            <div aria-busy="true" className="grid gap-4 px-2.5 pt-2">
              {[70, 55, 80, 60].map((w) => (
                <Skeleton key={w} shape="text" style={{ width: `${w}%` }} />
              ))}
            </div>
          ) : (
            days.map((day) => (
              <SidebarGroup key={day} label={day}>
                {talks
                  .filter((t) => t.day === day)
                  .map((t) => (
                    <SidebarItem
                      key={t.id}
                      icon={<ChatCircleIcon />}
                      render={<button type="button" />}
                      active={t.id === current}
                      onClick={() => open(t.id)}
                    >
                      {t.title}
                    </SidebarItem>
                  ))}
              </SidebarGroup>
            ))
          )}
        </SidebarContent>
        <SidebarFooter className="flex items-center gap-2.5 px-3 text-sm">
          <Avatar name={content.person} size="xs" />
          <span className="truncate">{content.person}</span>
        </SidebarFooter>
      </Sidebar>

      <main ref={main} className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:px-5">
          <SidebarTrigger className="md:hidden" aria-label="Open conversations" />
          {state === 'loading' ? (
            <Skeleton shape="text" className="w-32" />
          ) : (
            <h1 className="min-w-0 truncate font-medium text-sm">{talk?.title ?? 'New question'}</h1>
          )}
        </header>
        {state === 'error' && (
          <div className="px-4 pt-4">
            <Alert
              variant="warning"
              role="alert"
              className="mx-auto max-w-2xl items-center py-2.5 sm:[&>div]:flex sm:[&>div]:items-center sm:[&>div]:justify-between sm:[&>div]:gap-4"
            >
              <AlertTitle className="font-normal">
                Answers are not available right now. You can still read earlier ones.
              </AlertTitle>
              <AlertActions className="mt-0 shrink-0">
                <Button size="sm" variant="outline" onClick={() => location.reload()}>
                  Try again
                </Button>
              </AlertActions>
            </Alert>
          </div>
        )}
        {/* biome-ignore lint/a11y: only catches clicks on the links inside, which have their own keys */}
        <div
          className="flex min-h-0 flex-1"
          onClick={cite}
          onKeyDown={(event) => event.key === 'Escape' && setPassage(undefined)}
        >
          {state === 'loading' ? (
            <div aria-busy="true" className="flex w-full flex-col px-4 pt-6 pb-12">
              <div className="mx-auto grid w-full max-w-2xl gap-8">
                <span className="sr-only">Loading the conversation</span>
                <Skeleton className="h-10 w-3/5 justify-self-end rounded-xl rounded-br-xs" />
                <Skeleton shape="text" lines={5} />
              </div>
              <Skeleton className="mx-auto mt-auto h-13 max-w-2xl rounded-xl" />
            </div>
          ) : (
            <Chat
              key={visit}
              messages={talk?.messages ?? []}
              status={status}
              onSend={send}
              onStop={stop}
              onRetry={
                talk &&
                ((id) =>
                  answer(
                    talk.id,
                    talk.messages.slice(
                      0,
                      talk.messages.findIndex((m) => m.id === id),
                    ),
                  ))
              }
              waitingLabel={content.waiting}
              placeholder={content.placeholder}
              empty={
                <div className="grid gap-1.5">
                  <h2 className="type-display text-3xl">{content.greeting}</h2>
                  <p className="max-w-[52ch] text-muted-foreground text-sm">{content.about}</p>
                </div>
              }
              suggestions={content.suggestions}
              footer={content.footer}
              openSource={passage && `#passage-${passage.id}`}
            />
          )}
          {passage && (
            <aside
              aria-label="Passage"
              onKeyDown={(event) => event.key === 'Escape' && setPassage(undefined)}
              className="flex w-full max-w-88 shrink-0 flex-col border-l bg-sunken transition-[opacity,translate] duration-base ease-out max-lg:fixed max-lg:inset-y-0 max-lg:right-0 max-lg:z-40 max-lg:bg-background max-lg:shadow-lg starting:translate-x-2 starting:opacity-0 motion-reduce:starting:translate-x-0"
            >
              <header className="flex items-start gap-3 p-4 pb-3">
                <FileTextIcon aria-hidden className="mt-0.5 size-4.5 shrink-0 text-muted-foreground" />
                <div className="grid min-w-0 flex-1 text-sm">
                  <h2 className="font-semibold">{passage.document}</h2>
                  <p className="text-muted-foreground">{passage.place}</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Close the passage"
                  // It covers what was pressed on a small screen, so the keyboard has to come along.
                  autoFocus
                  className="-mt-1 -mr-1"
                  onClick={() => setPassage(undefined)}
                >
                  <XIcon />
                </Button>
              </header>
              <div key={passage.id} className="grid gap-3 overflow-y-auto px-4 pb-6 text-sm">
                <p className="text-muted-foreground">{passage.before}</p>
                <blockquote className="-mx-2 rounded-sm bg-brand-soft px-2 py-1.5 text-base">
                  {passage.quote}
                </blockquote>
                <p className="text-muted-foreground">{passage.after}</p>
              </div>
            </aside>
          )}
        </div>
      </main>
    </SidebarProvider>
  )
}
