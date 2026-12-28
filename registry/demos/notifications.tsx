import { PackageIcon, WarningIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type NotificationItem, Notifications } from '@/components/blocks/notifications'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

const first: NotificationItem[] = [
  {
    id: '1',
    group: 'Today',
    title: 'Maren Holt asked when the Galaxy is ready',
    detail: 'I leave for the ferry on Saturday morning, so Friday is the last day.',
    time: '20 minutes ago',
    read: false,
    media: <Avatar name="Maren Holt" size="sm" />,
  },
  {
    id: '2',
    group: 'Today',
    title: 'Two sets of 105 pads left',
    time: '08:00',
    read: false,
    media: <WarningIcon className="mx-1.5 text-warning-text" />,
  },
  {
    id: '3',
    group: 'Yesterday',
    title: 'Tomasz gave you the brake bleed on the Orbea',
    time: '16:32',
    read: true,
    media: <Avatar name="Tomasz Wrona" size="sm" />,
  },
  {
    id: '4',
    group: 'Yesterday',
    title: 'The spoke order moved to Thursday',
    time: '07:45',
    read: true,
    media: <PackageIcon className="mx-1.5" />,
  },
]

export function WorkshopBell() {
  const [items, setItems] = useState(first)
  return (
    <div className="flex h-[30rem] items-start justify-end sm:justify-center">
      <Notifications
        defaultOpen
        items={items}
        onOpen={() => {}}
        onRead={(id, read) => setItems((now) => now.map((i) => (i.id === id ? { ...i, read } : i)))}
        onReadAll={() => setItems((now) => now.map((i) => ({ ...i, read: true })))}
        footer={
          <Button size="sm" variant="ghost">
            Choose what is sent
          </Button>
        }
      />
    </div>
  )
}
