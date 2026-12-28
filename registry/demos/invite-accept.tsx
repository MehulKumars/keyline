'use client'

import { type Invitation, InviteAccept } from '@/components/blocks/invite-accept'
import { Button } from '@/components/ui/button'

const now = Date.parse('2026-09-08T10:00:00Z')
const wait = () => new Promise((r) => setTimeout(r, 800))

const invite: Invitation = {
  place: 'Ridgeline Seed Library',
  from: 'Tomás Aguirre',
  email: 'wren.adeyemi@example.com',
  role: 'a curator',
  about: 'You can add seeds, lend them out and correct the notes.',
  expires: '2026-09-14T10:00:00Z',
}

const shared = {
  className: 'mx-auto max-w-md p-5 sm:px-8 sm:py-12',
  invite,
  now,
  onAccept: async () => {
    await wait()
    return undefined
  },
  onDecline: wait,
  onSignIn: () => {},
  onAskAgain: wait,
  enter: (
    <Button size="lg" className="w-full">
      Open the library
    </Button>
  ),
}

export function RightAccount() {
  return <InviteAccept {...shared} account="wren.adeyemi@example.com" />
}

export function WrongAccount() {
  return <InviteAccept {...shared} account="wren@oldschool.example" />
}

export function RunOut() {
  return <InviteAccept {...shared} invite={{ ...invite, expires: '2026-09-01T10:00:00Z' }} />
}

export function NotSignedIn() {
  return <InviteAccept {...shared} />
}
