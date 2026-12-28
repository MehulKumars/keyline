'use client'

import {
  BookOpenTextIcon,
  CalendarDotsIcon,
  CreditCardIcon,
  EnvelopeSimpleIcon,
  PackageIcon,
  ScalesIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { type Integration, Integrations } from '@/components/blocks/integrations'
import { Toaster, toast } from '@/components/ui/toast'

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const shop: Integration[] = [
  {
    id: 'post',
    name: 'Fjordpost',
    mark: <PackageIcon />,
    does: 'Buys a label for every order and sends the tracking number to the buyer.',
    status: 'attention',
    account: 'Solheim Ceramics',
    problem: 'The password was changed on Monday. Three orders have no label yet.',
    stops: ['Labels for new orders', 'Tracking numbers in emails to buyers'],
    keeps: 'Labels you already bought stay valid.',
  },
  {
    id: 'cards',
    name: 'Tillpay',
    mark: <CreditCardIcon />,
    does: 'Takes card payments in the shop and pays them out every Friday.',
    status: 'on',
    account: 'ingrid@solheimceramics.example',
    last: 'Last payment 12 minutes ago',
    stops: [
      'Card payments at checkout. Buyers can only pay by bank transfer.',
      'Refunds from the order page',
    ],
    keeps: 'Money that is already on its way is still paid out on Friday.',
  },
  {
    id: 'calendar',
    name: 'Daybook',
    mark: <CalendarDotsIcon />,
    does: 'Puts class bookings in your calendar and blocks the hours you are away.',
    status: 'on',
    account: 'Studio calendar',
    last: 'In step since this morning',
    stops: ['New bookings in your calendar', 'Hours you block in Daybook can be booked again'],
    keeps: 'Bookings that are already in the calendar stay there.',
  },
  {
    id: 'books',
    name: 'Ledgerline',
    mark: <BookOpenTextIcon />,
    does: 'Writes every sale and refund into your bookkeeping at the end of the day.',
    status: 'off',
  },
  {
    id: 'mail',
    name: 'Letterbox',
    mark: <EnvelopeSimpleIcon />,
    does: 'Sends a short letter to buyers who asked for one when you open the shop.',
    status: 'off',
  },
  {
    id: 'scale',
    name: 'Workshop scale',
    mark: <ScalesIcon />,
    does: 'Reads the weight of a parcel from a scale on the same network.',
    status: 'off',
    blocked: 'Part of the Studio plan',
  },
]

/** Connect Ledgerline, connect Fjordpost again, or open Disconnect to read what stops. */
export function ShopConnections() {
  const [items, setItems] = useState(shop)
  const change = (id: string, part: Partial<Integration>) =>
    setItems((now) => now.map((i) => (i.id === id ? { ...i, ...part } : i)))
  const name = (id: string) => items.find((i) => i.id === id)?.name
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Integrations
        items={items}
        onSettings={(id) => toast(`Settings for ${name(id)}`)}
        onConnect={async (id) => {
          await wait(900)
          if (id === 'mail') return 'Letterbox did not answer. Try again in a few minutes.'
          change(id, { status: 'on', last: 'Connected just now', account: 'Solheim Ceramics' })
          toast.success(`${name(id)} is connected`)
          return undefined
        }}
        onDisconnect={async (id) => {
          await wait(600)
          change(id, { status: 'off' })
          toast(`${name(id)} is disconnected`)
          return undefined
        }}
      />
      <Toaster />
    </div>
  )
}

export function Loading() {
  return (
    <Integrations
      className="mx-auto max-w-3xl"
      items={[]}
      loading
      onConnect={async () => undefined}
      onDisconnect={async () => undefined}
    />
  )
}
