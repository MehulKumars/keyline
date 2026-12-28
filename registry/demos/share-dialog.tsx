'use client'

import { useState } from 'react'
import { ShareDialog, type ShareLink, type SharePerson } from '@/components/blocks/share-dialog'

const roles = [
  { value: 'view', label: 'Can listen' },
  { value: 'comment', label: 'Can comment' },
  { value: 'edit', label: 'Can edit' },
]

const band: SharePerson[] = [
  { id: '1', name: 'Ilse Vermeer', email: 'ilse@lowtide.example', role: 'owner' },
  { id: '2', name: 'Kwame Boateng', email: 'kwame@lowtide.example', role: 'edit' },
  { id: '3', name: 'Rosa Delgado', email: 'rosa.delgado@example.com', role: 'comment' },
  { id: '4', email: 'mixing@northroom.example', role: 'view', pending: true },
]

function Demo({ start, locked }: { start: ShareLink; locked?: string }) {
  const [people, setPeople] = useState(band)
  const [link, setLink] = useState(start)
  return (
    <div className="grid min-h-160 place-items-center">
      <ShareDialog
        defaultOpen
        subject="Harbour lights, rough mix 3"
        people={people}
        roles={roles}
        url="https://lowtide.example/m/harbour-lights-3"
        link={link}
        linkLocked={locked}
        onLink={setLink}
        onInvite={async (emails, role) => {
          await new Promise((r) => setTimeout(r, 600))
          setPeople((now) => [...now, ...emails.map((email) => ({ id: email, email, role, pending: true }))])
          return undefined
        }}
        onRole={(id, role) => setPeople((now) => now.map((p) => (p.id === id ? { ...p, role } : p)))}
        onRemove={(id) => setPeople((now) => now.filter((p) => p.id !== id))}
      />
    </div>
  )
}

export function RoughMix() {
  return <Demo start={{ on: true, role: 'comment', days: 7 }} />
}

export function PeopleOnly() {
  return <Demo start={{ on: false, role: 'view', days: 7 }} />
}

export function LinksNotAllowed() {
  return (
    <Demo
      start={{ on: false, role: 'view', days: 7 }}
      locked="Your label switched links off. Invite people by email."
    />
  )
}
