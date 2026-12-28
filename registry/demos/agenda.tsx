'use client'

import { Agenda, type AgendaEvent } from '@/components/blocks/agenda'
import { Button } from '@/components/ui/button'
import { Toaster, toast } from '@/components/ui/toast'

const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute)

const visits: AgendaEvent[] = [
  { id: 'd', title: 'Van to the garage by 18:00', start: at(6, 0), end: at(7, 0), allDay: true },
  {
    id: 'a',
    title: 'Upright, tuning',
    start: at(6, 9),
    end: at(6, 10, 15),
    place: 'Marlowe Primary, music room',
  },
  {
    id: 'b',
    title: 'Concert grand, tuning before rehearsal',
    start: at(6, 10, 45),
    end: at(6, 12, 30),
    place: 'Orchard Hall, stage door on Finch Lane',
    detail: 'Tune to 442. The orchestra comes in at 12:45.',
    action: (
      <Button size="sm" onClick={() => toast.success('Orchard Hall marked as done')}>
        Mark as done
      </Button>
    ),
  },
  {
    id: 'c',
    title: 'Sticking keys, first look',
    start: at(6, 14, 15),
    end: at(6, 15),
    place: 'Mrs Abiola, 8 Harbour Row',
    detail: 'Baby grand from 1931. Bring the small punches.',
    action: (
      <Button size="sm" variant="outline" onClick={() => toast('Opening directions to 8 Harbour Row')}>
        Directions
      </Button>
    ),
  },
  {
    id: 'e',
    title: 'Two practice pianos',
    start: at(6, 15, 30),
    end: at(6, 17),
    place: 'Conservatory, rooms 4 and 6',
  },
  { id: 'f', title: 'New strings, bass section', start: at(7, 9, 30), end: at(7, 13), place: 'Workshop' },
  { id: 'g', title: 'Collect felt from the post', start: at(7, 16), end: at(7, 16, 20) },
  {
    id: 'h',
    title: 'Yearly service, four uprights',
    start: at(11, 8, 30),
    end: at(11, 14),
    place: 'Dunmore School',
  },
]

/** A piano tuner between two jobs. The one that is on now says how long is left. */
export function TunersDay() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <Agenda events={visits} now={at(6, 11, 5)} onOpen={(e) => toast(e.title, { description: e.place })} />
      <Toaster />
    </div>
  )
}

/** Between two visits: the line shows where the day is, and what comes next has the button. */
export function InAGap() {
  return <Agenda className="mx-auto max-w-xl" events={visits} now={at(6, 13, 20)} ahead={1} />
}

export function FreeDay() {
  return (
    <Agenda
      className="mx-auto max-w-xl"
      events={visits}
      now={at(8, 10)}
      empty="No visits today. The next one is on Monday."
    />
  )
}

export function Loading() {
  return <Agenda className="mx-auto max-w-xl" events={[]} now={at(6, 11, 5)} loading />
}
