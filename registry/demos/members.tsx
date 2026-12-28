import { useState } from 'react'
import { type Member, Members } from '@/components/blocks/members'
import { Toaster, toast } from '@/components/ui/toast'

const roles = [
  { value: 'owner', label: 'Owner', about: 'Everything, including billing and closing the workshop.' },
  { value: 'mechanic', label: 'Mechanic', about: 'Takes in bikes, changes jobs and orders parts.' },
  { value: 'counter', label: 'Counter', about: 'Sees jobs, writes to customers and takes payment.' },
]

const first: Member[] = [
  {
    id: '1',
    name: 'Ines Barros',
    email: 'ines@harbourcycles.example',
    role: 'owner',
    status: 'active',
    seen: 'Now',
    you: true,
    locked: 'You are the only owner. Make someone else an owner first.',
  },
  {
    id: '2',
    name: 'Tomasz Wrona',
    email: 'tomasz@harbourcycles.example',
    role: 'mechanic',
    status: 'active',
    seen: 'Today',
  },
  {
    id: '3',
    name: 'Priya Nair',
    email: 'priya@harbourcycles.example',
    role: 'mechanic',
    status: 'active',
    seen: '3 days ago',
  },
  {
    id: '4',
    email: 'saturday.help@example.com',
    role: 'counter',
    status: 'pending',
    seen: 'Invited on Tuesday',
  },
]

export function WorkshopTeam() {
  const [members, setMembers] = useState(first)
  return (
    <div className="max-w-4xl">
      <Members
        members={members}
        roles={roles}
        note={`${members.length} of 6 places used`}
        onInvite={async (emails, role) => {
          await new Promise((r) => setTimeout(r, 600))
          setMembers((now) => [
            ...now,
            ...emails.map(
              (email): Member => ({ id: email, email, role, status: 'pending', seen: 'Invited just now' }),
            ),
          ])
          toast.success(emails.length > 1 ? `${emails.length} invitations sent` : 'Invitation sent')
        }}
        onRole={(id, role) => setMembers((now) => now.map((m) => (m.id === id ? { ...m, role } : m)))}
        onResend={() => toast.success('Invitation sent again')}
        onRemove={(id) => {
          const before = members
          setMembers(members.filter((m) => m.id !== id))
          toast('Removed', { action: { label: 'Undo', onClick: () => setMembers(before) } })
        }}
      />
      <Toaster />
    </div>
  )
}
