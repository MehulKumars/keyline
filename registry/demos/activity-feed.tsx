import { PackageIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type ActivityEvent, ActivityFeed } from '@/components/blocks/activity-feed'

const first: ActivityEvent[] = [
  { id: '1', day: 'Monday', who: 'Tomasz Wrona', what: 'took the bike in', time: '09:12' },
  {
    id: '2',
    day: 'Monday',
    who: 'Tomasz Wrona',
    what: 'wrote',
    time: '09:20',
    comment: 'Three broken spokes on the drive side. The rim is still true enough to keep.',
  },
  {
    id: '3',
    day: 'Yesterday',
    icon: <PackageIcon />,
    what: 'The order for 36 spokes was moved to Thursday by the supplier',
    time: '07:45',
  },
  {
    id: '4',
    day: 'Yesterday',
    who: 'Ines Barros',
    what: (
      <>
        changed the date to <span className="text-foreground">Friday</span>
      </>
    ),
    time: '10:02',
  },
]

export function OneRepair() {
  const [events, setEvents] = useState(first)
  return (
    <ActivityFeed
      className="max-w-xl"
      events={events}
      onOlder={() => {}}
      you="Ines Barros"
      onComment={async (text) => {
        await new Promise((r) => setTimeout(r, 500))
        setEvents((now) => [
          ...now,
          {
            id: String(now.length + 1),
            day: 'Today',
            who: 'Ines Barros',
            what: 'wrote',
            time: 'just now',
            comment: text,
          },
        ])
      }}
    />
  )
}
