'use client'

import { DeleteAccount } from '@/components/blocks/delete-account'
import { Button } from '@/components/ui/button'

const wait = () => new Promise((r) => setTimeout(r, 800))

const shared = {
  className: 'max-w-3xl p-5 sm:p-8',
  account: 'elif.demir@example.com',
  today: '2026-06-02',
  lost: ['214 runs and their maps', '3 training plans', 'Your place in 2 clubs', '61 photos'],
  stays: [
    'Two invoices, because the law asks us to keep them for 7 years',
    'Your times in races you entered, without your name',
  ],
  onExport: async () => {
    await wait()
    return 'We are packing it. The link comes to your address within an hour.'
  },
  onDelete: async () => {
    await wait()
    return undefined
  },
  onKeep: wait,
}

export function LeaveTheRunningApp() {
  return <DeleteAccount {...shared} />
}

export function OnlyOwnerOfAClub() {
  return (
    <DeleteAccount
      {...shared}
      blockers={[
        {
          id: 'club',
          title: 'You are the only owner of Moda Coast Runners, which has 38 members.',
          action: (
            <Button variant="outline" size="sm">
              Choose a new owner
            </Button>
          ),
        },
      ]}
    />
  )
}

export function StillTimeToKeepIt() {
  return <DeleteAccount {...shared} scheduledFor="2026-07-02" />
}
