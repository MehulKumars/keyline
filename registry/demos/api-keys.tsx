'use client'

import { useState } from 'react'
import { type ApiKey, ApiKeys, type KeyScope, maskKey } from '@/components/blocks/api-keys'

const now = Date.parse('2026-05-18T09:00:00Z')

const scopes: KeyScope[] = [
  { value: 'sensors:read', label: 'Read sensors', about: 'See every reading and where the sensors stand.' },
  { value: 'alerts:read', label: 'Read alerts', about: 'See who is warned, with their phone numbers.' },
  {
    value: 'valves:write',
    label: 'Move valves',
    about: 'Open and close water in any greenhouse.',
    writes: true,
  },
]

const first: ApiKey[] = [
  {
    id: '1',
    name: 'Wall display in the packing hall',
    hint: 'gh_live_…71be',
    scopes: ['sensors:read'],
    created: '2026-01-12T10:00:00Z',
    lastUsed: '2026-05-18T08:58:00Z',
    expires: '2027-01-12T10:00:00Z',
    by: 'Marit',
  },
  {
    id: '2',
    name: 'Night watering script',
    hint: 'gh_live_…c04d',
    scopes: ['sensors:read', 'valves:write'],
    created: '2026-02-20T10:00:00Z',
    lastUsed: '2026-05-18T02:00:00Z',
    expires: '2026-05-21T10:00:00Z',
    by: 'Teun',
  },
  {
    id: '3',
    name: 'Trial with the weather service',
    hint: 'gh_live_…5a90',
    scopes: ['sensors:read', 'alerts:read'],
    created: '2025-10-02T10:00:00Z',
    lastUsed: '2025-11-30T10:00:00Z',
    by: 'Marit',
  },
]

function Demo({ start, open }: { start: ApiKey[]; open?: boolean }) {
  const [keys, setKeys] = useState(start)
  return (
    <ApiKeys
      className="max-w-5xl p-5 sm:p-8"
      keys={keys}
      scopes={scopes}
      now={now}
      defaultOpen={open}
      note="A key lets a program act as Van Dalen Greenhouses. Give each program its own."
      onCreate={async ({ name, scopes: picked, days }) => {
        await new Promise((r) => setTimeout(r, 700))
        const secret = 'gh_demo_not-a-real-key-Zq81mVtR4xLw02'
        setKeys((list) => [
          {
            id: String(list.length + 1),
            name,
            hint: maskKey(secret),
            scopes: picked,
            created: new Date(now).toISOString(),
            expires: days ? new Date(now + days * 86_400_000).toISOString() : undefined,
          },
          ...list,
        ])
        return secret
      }}
      onRevoke={async (id) => {
        await new Promise((r) => setTimeout(r, 700))
        setKeys((list) => list.filter((k) => k.id !== id))
      }}
    />
  )
}

export function GreenhouseKeys() {
  return <Demo start={first} />
}

export function MakeAKey() {
  return <Demo start={first} open />
}

export function NoKeysYet() {
  return <Demo start={[]} />
}
