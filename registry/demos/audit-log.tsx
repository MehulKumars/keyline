'use client'

import { type AuditEntry, AuditLog } from '@/components/blocks/audit-log'

const actions = [
  { value: 'sign-in', label: 'Signing in' },
  { value: 'people', label: 'People and roles' },
  { value: 'records', label: 'Animal records' },
  { value: 'settings', label: 'Settings' },
  { value: 'export', label: 'Exports' },
]

const entries: AuditEntry[] = [
  {
    id: '9',
    at: '2026-04-14T15:22:00Z',
    who: { name: 'Hanne Lauritsen' },
    action: 'people',
    did: 'made Oskar Friis a vet',
    changes: [
      { field: 'Role', before: 'Assistant', after: 'Vet' },
      { field: 'May prescribe', before: 'No', after: 'Yes' },
    ],
    from: 'Clinic, front desk',
  },
  {
    id: '8',
    at: '2026-04-14T13:05:00Z',
    who: { name: 'Oskar Friis' },
    action: 'records',
    did: 'changed the dose for Pepper, a cat of the Ekdahl family',
    changes: [{ field: 'Meloxicam', before: '0.5 ml once a day', after: '0.3 ml once a day' }],
    from: 'Room 2',
  },
  {
    id: '7',
    at: '2026-04-14T08:30:00Z',
    who: { name: 'Night backup', kind: 'key' },
    action: 'export',
    did: 'downloaded 4,118 records',
    from: '203.0.113.24',
  },
  {
    id: '6',
    at: '2026-04-13T17:48:00Z',
    who: { name: 'Mei Tanaka' },
    action: 'sign-in',
    did: 'signed in on a new phone',
    from: 'Aarhus',
  },
  {
    id: '5',
    at: '2026-04-13T10:12:00Z',
    who: { name: 'Hanne Lauritsen' },
    action: 'settings',
    did: 'changed how long records are kept',
    changes: [{ field: 'Keep records for', before: '5 years', after: '10 years' }],
    from: 'Clinic, front desk',
  },
  {
    id: '4',
    at: '2026-04-13T03:00:00Z',
    who: { name: 'The system', kind: 'system' },
    action: 'people',
    did: 'ended the invitation of locum@example.com after 7 days',
  },
]

const shared = {
  actions,
  timeZone: 'Europe/Copenhagen',
  kept: 'Entries are kept for two years. Nobody can change them.',
}

export function VetClinic() {
  return <AuditLog {...shared} className="max-w-4xl p-5 sm:p-8" entries={entries} />
}

export function NothingMatches() {
  return (
    <AuditLog
      {...shared}
      className="max-w-4xl p-5 sm:p-8"
      entries={entries}
      defaultFilter={{ query: 'rabies', filters: { who: ['Mei Tanaka'] }, sort: 'new' }}
    />
  )
}
