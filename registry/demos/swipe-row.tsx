'use client'

import { ArchiveIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { PhoneFrame } from '@/components/ui/safe-area'
import { ScreenHeader } from '@/components/ui/screen-header'
import { SwipeRow } from '@/components/ui/swipe-row'

const calls = [
  {
    who: 'Ruth, upstairs',
    said: 'The parcel is with me. I am home until eight.',
    when: '14:20',
    length: '0:18',
  },
  {
    who: 'Dr. Okafor’s practice',
    said: 'Your appointment moves to Thursday at 9:15.',
    when: '11:02',
    length: '0:41',
  },
  {
    who: 'Garage Lindqvist',
    said: 'It was the belt. You can collect the car from four.',
    when: 'Yesterday',
    length: '1:07',
  },
  { who: 'Unknown number', said: 'No words, only traffic.', when: 'Yesterday', length: '0:06' },
  {
    who: 'Tomas',
    said: 'Call me when you find the other key, it is not in the drawer.',
    when: 'Friday',
    length: '0:24',
  },
]

/** Swipe a row to the left, or use the button at its end. */
export function Voicemail() {
  const [list, setList] = useState(calls)
  const remove = (who: string) => setList((now) => now.filter((c) => c.who !== who))
  return (
    <PhoneFrame>
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
        <ScreenHeader title="Voicemail" />
        {list.length === 0 ? (
          <Empty className="pt-24">
            <EmptyTitle>No voicemail</EmptyTitle>
            <EmptyDescription>Messages stay here for 30 days, or until you remove them.</EmptyDescription>
            <EmptyActions>
              <Button variant="outline" onClick={() => setList(calls)}>
                Put them back
              </Button>
            </EmptyActions>
          </Empty>
        ) : (
          <ul className="divide-y divide-border border-y">
            {list.map((call, i) => (
              <li key={call.who}>
                <SwipeRow
                  label={`voicemail from ${call.who}`}
                  defaultOpen={i === 1}
                  actions={[
                    {
                      label: 'Delete',
                      icon: TrashIcon,
                      tone: 'destructive',
                      onSelect: () => remove(call.who),
                    },
                    { label: 'Archive', icon: ArchiveIcon, onSelect: () => remove(call.who) },
                  ]}
                >
                  <div className="grid gap-0.5 py-3 pl-5">
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="truncate font-medium">{call.who}</span>
                      <span className="shrink-0 text-muted-foreground text-sm tabular-nums">{call.when}</span>
                    </p>
                    <p className="line-clamp-2 text-muted-foreground text-sm">{call.said}</p>
                  </div>
                </SwipeRow>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PhoneFrame>
  )
}
