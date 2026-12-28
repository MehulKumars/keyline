'use client'

import { PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type HookAttempt, type Webhook, Webhooks } from '@/components/blocks/webhooks'
import { Button } from '@/components/ui/button'

const parcel = (id: string, place: string) =>
  JSON.stringify({ event: 'parcel.arrived', parcel: id, locker: place, at: '2026-04-09T11:41:07Z' }, null, 2)

const start: Webhook[] = [
  {
    id: 'shop',
    url: 'https://orders.birchandlinen.example/hooks/lockers',
    events: ['parcel.arrived', 'parcel.collected', 'parcel.returned'],
    on: true,
    attempts: [
      {
        id: 'a1',
        event: 'parcel.arrived',
        at: 'Today, 11:41',
        status: 500,
        took: 840,
        retry: 'in 12 minutes',
        body: parcel('PL-88213', 'Station Road 4'),
        answer: 'TypeError: Cannot read properties of null (reading "customer")',
      },
      {
        id: 'a2',
        event: 'parcel.arrived',
        at: 'Today, 11:26',
        status: null,
        body: parcel('PL-88213', 'Station Road 4'),
      },
      {
        id: 'a3',
        event: 'parcel.collected',
        at: 'Today, 09:03',
        status: 200,
        took: 112,
        body: parcel('PL-88197', 'Mill Lane 1'),
        answer: 'ok',
      },
    ],
  },
  {
    id: 'board',
    url: 'https://board.example/api/incoming/lockers',
    events: ['locker.full'],
    on: true,
    attempts: [{ id: 'b1', event: 'locker.full', at: 'Yesterday, 18:20', status: 204, took: 65 }],
  },
  { id: 'old', url: 'https://old-shop.example/hook', events: ['parcel.arrived'], on: false, attempts: [] },
]

const wait = () => new Promise((r) => setTimeout(r, 900))
const add = (
  <Button>
    <PlusIcon weight="bold" /> Add address
  </Button>
)

function Demo({ first }: { first: Webhook[] }) {
  const [hooks, setHooks] = useState(first)
  const put = (id: string, attempt: HookAttempt) =>
    setHooks((now) => now.map((h) => (h.id === id ? { ...h, attempts: [attempt, ...h.attempts] } : h)))
  return (
    <Webhooks
      className="max-w-4xl p-5 sm:p-8"
      hooks={hooks}
      add={add}
      onToggle={(id, on) => setHooks((now) => now.map((h) => (h.id === id ? { ...h, on } : h)))}
      onTest={async (id, event) => {
        await wait()
        const attempt = { id: crypto.randomUUID(), event, at: 'Just now', status: 200, took: 131, test: true }
        put(id, attempt)
        return attempt
      }}
      onResend={async (id, attempt) => {
        await wait()
        const old = hooks.find((h) => h.id === id)?.attempts.find((a) => a.id === attempt)
        if (old)
          put(id, {
            ...old,
            id: crypto.randomUUID(),
            at: 'Just now',
            status: 200,
            retry: undefined,
            answer: 'ok',
          })
      }}
    />
  )
}

export function ParcelLockers() {
  return <Demo first={start} />
}

export function NoAddressYet() {
  return <Demo first={[]} />
}
