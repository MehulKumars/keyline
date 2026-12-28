'use client'

import { ReceiptIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { findMentions, type Mention, MentionInput, type MentionSource } from '@/components/ui/mention-input'

const people: MentionSource = {
  trigger: '@',
  name: 'People',
  items: [
    ['ines', 'Inès Moreau', 'Workshop'],
    ['tomasz', 'Tomasz Wilk', 'Delivery'],
    ['priya', 'Priya Raman', 'Upholstery'],
    ['priyal', 'Priya Lund', 'Accounts'],
    ['kofi', 'Kofi Mensah', 'Workshop'],
  ].map(([id, label, detail]) => ({
    id: id as string,
    label: label as string,
    detail,
    icon: <Avatar name={label as string} size="xs" />,
  })),
}

const orders: MentionSource = {
  trigger: '#',
  name: 'Orders',
  items: [
    { id: 'o-2214', label: '2214', detail: 'Oak bench, 3 m', keywords: 'oak bench' },
    { id: 'o-2217', label: '2217', detail: 'Six dining chairs', keywords: 'chairs dining' },
    { id: 'o-2220', label: '2220', detail: 'Reading chair', keywords: 'chair reading' },
  ].map((o) => ({ ...o, icon: <ReceiptIcon /> })),
}

const SOURCES = [people, orders]
const NOTE =
  'The fabric for #2217 came in two shades. @Priya Raman can you match them before @Tomasz Wilk loads the van?'

export function OrderNote() {
  const [text, setText] = useState(NOTE)
  const [named, setNamed] = useState<Mention[]>(() => findMentions(NOTE, SOURCES))
  const told = named.filter((m) => m.trigger === '@').map((m) => m.label)
  return (
    <div className="grid w-full max-w-lg gap-2">
      <MentionInput
        aria-label="Note for the team"
        aria-describedby="order-note-hint"
        value={text}
        onValueChange={(next, mentions) => {
          setText(next)
          setNamed(mentions)
        }}
        sources={SOURCES}
        placeholder="Write a note"
        rows={4}
      />
      <p id="order-note-hint" className="text-muted-foreground text-sm">
        {told.length
          ? `${told.join(', ')} will get a message.`
          : 'Type @ to tell someone, # to link an order.'}
      </p>
    </div>
  )
}
