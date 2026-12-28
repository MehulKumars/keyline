import { useState } from 'react'
import { type WeekEvent, WeekView } from '@/components/blocks/week-view'
import { Toaster, toast } from '@/components/ui/toast'

const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute)

const events: WeekEvent[] = [
  { id: 'a', title: 'Film developing, group', start: at(4, 10), end: at(4, 12, 30), detail: 'Wet room' },
  { id: 'b', title: 'Enlarger 1', start: at(5, 9), end: at(5, 12), detail: 'Ravi', tone: 'busy' },
  { id: 'c', title: 'Enlarger 2', start: at(5, 11), end: at(5, 14), detail: 'You', tone: 'mine' },
  { id: 'd', title: 'Mix chemistry', start: at(6, 8), end: at(6, 8, 45), detail: 'Wet room' },
  { id: 'e', title: 'Enlarger 1', start: at(6, 14), end: at(6, 17), detail: 'Meera', tone: 'busy' },
  { id: 'f', title: 'Repair visit, big enlarger', start: at(7, 13), end: at(7, 15), detail: 'Room 2' },
  { id: 'g', title: 'Enlarger 1', start: at(8, 16), end: at(8, 19), detail: 'You', tone: 'mine' },
  { id: 'h', title: 'Enlarger 3', start: at(8, 17), end: at(8, 20), detail: 'Tara', tone: 'busy' },
  { id: 'i', title: 'First prints, open to all', start: at(9, 16), end: at(9, 18), detail: 'Everyone' },
]

/** Tab goes to one event, then the arrow keys move between times and days. */
export function DarkroomWeek() {
  const [week, setWeek] = useState(at(6, 0))
  return (
    <>
      <WeekView
        week={week}
        onWeekChange={setWeek}
        events={events}
        now={at(6, 11, 20)}
        onOpen={(e) => toast(e.title, { description: e.detail })}
      />
      <Toaster />
    </>
  )
}
