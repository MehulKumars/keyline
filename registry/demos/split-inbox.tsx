import { useState } from 'react'
import { type InboxItem, SplitInbox } from '@/components/blocks/split-inbox'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

const messages: (InboxItem & { body: string[] })[] = [
  {
    id: '1',
    from: 'Maren Holt',
    title: 'Is the Galaxy ready?',
    preview: 'I leave for the ferry on Saturday morning, so Friday is the last day',
    time: '08:40',
    unread: true,
    badge: <Badge variant="warning">Late</Badge>,
    body: [
      'Hello, I leave for the ferry on Saturday morning, so Friday is the last day I can pick it up.',
      'If the spokes do not come, could you put in whatever you have so that it holds for two weeks?',
    ],
  },
  {
    id: '2',
    from: 'Joel Adeyemi',
    title: 'Brakes still squeal',
    preview: 'Only in the rain, and only the front one',
    time: '08:05',
    unread: true,
    body: [
      'Only in the rain, and only the front one. I can bring it past on Wednesday after work if you have five minutes.',
    ],
  },
  {
    id: '3',
    from: 'Wheelbase Supply',
    title: 'Your order is delayed',
    preview: '36 spokes, 292 mm, now expected on Thursday',
    time: 'Yesterday',
    body: ['36 spokes, 292 mm, are now expected on Thursday. The rest of the order was sent today.'],
  },
  {
    id: '4',
    from: 'Agnes Lund',
    title: 'Child seat for a Pashley',
    preview: 'Does the rack on the Britannia take the usual clamp?',
    time: 'Yesterday',
    body: ['Does the rack on the Britannia take the usual clamp, or do I need the adapter as well?'],
  },
]

/** Click the list once, then read with the up and down keys. */
export function WorkshopMail() {
  const [selected, setSelected] = useState<string | null>('1')
  const [read, setRead] = useState<string[]>(['1'])
  const open = messages.find((m) => m.id === selected)
  return (
    <div className="flex h-[30rem] overflow-hidden rounded-lg border">
      <SplitInbox
        label="Messages"
        items={messages.map((m) => ({ ...m, unread: m.unread && !read.includes(m.id) }))}
        selected={selected}
        onSelect={(id) => {
          setSelected(id)
          setRead([...read, id])
        }}
        detail={
          open && (
            <article className="grid content-start gap-5 p-5 md:p-6">
              <header className="grid gap-1">
                <h2 className="font-semibold text-lg">{open.title}</h2>
                <p className="text-muted-foreground text-sm">
                  {open.from}, {open.time.toLowerCase()}
                </p>
              </header>
              <div className="grid max-w-[60ch] gap-3">
                {open.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="flex gap-2">
                <Button size="sm">Reply</Button>
                <Button size="sm" variant="outline">
                  Open the job
                </Button>
              </div>
            </article>
          )
        }
      />
    </div>
  )
}

export function EmptyInbox() {
  return (
    <div className="flex h-72 overflow-hidden rounded-lg border">
      <SplitInbox
        label="Messages"
        items={[]}
        selected={null}
        onSelect={() => {}}
        detail={null}
        placeholder="Messages open here."
        empty={
          <Empty>
            <EmptyTitle>No messages</EmptyTitle>
            <EmptyDescription>Texts and emails from customers arrive here.</EmptyDescription>
          </Empty>
        }
      />
    </div>
  )
}
