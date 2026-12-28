'use client'

import { useState } from 'react'
import { type MonthEvent, MonthView } from '@/components/blocks/month-view'
import { Toaster, toast } from '@/components/ui/toast'

const at = (day: number, hour = 0, minute = 0) => new Date(2027, 0, day, hour, minute)
const one = (
  id: string,
  title: string,
  day: number,
  hour: number,
  hours: number,
  more?: Partial<MonthEvent>,
): MonthEvent => ({ id, title, start: at(day, hour), end: at(day, hour + hours), ...more })

const studio: MonthEvent[] = [
  { id: 'closed', title: 'Studio closed', start: at(1), end: at(3), tone: 'busy' },
  { id: 'bisque', title: 'Bisque firing', start: at(8), end: at(9), detail: 'Large kiln' },
  { id: 'glaze', title: 'Glaze firing, then cooling', start: at(15), end: at(18), detail: 'Large kiln' },
  { id: 'wood', title: 'Wood firing at Holm farm', start: at(22), end: at(24), tone: 'mine' },
  { id: 'sale', title: 'Seconds sale', start: at(30), end: at(30), allDay: true },
  one('w1', 'Wheel, beginners', 5, 18, 2, { detail: 'Six places' }),
  one('w2', 'Wheel, beginners', 12, 18, 2, { detail: 'Six places' }),
  one('w3', 'Wheel, beginners', 19, 18, 2, { detail: 'Six places' }),
  one('w4', 'Wheel, beginners', 26, 18, 2, { detail: 'Six places' }),
  one('h1', 'Handbuilding', 7, 10, 3),
  one('h2', 'Handbuilding', 14, 10, 3),
  one('h3', 'Handbuilding', 21, 10, 3),
  one('h4', 'Handbuilding', 28, 10, 3),
  one('clay', 'Clay delivery', 14, 9, 1, { detail: '400 kg, needs two people', tone: 'busy' }),
  one('mix', 'Mix the celadon', 14, 14, 2, { tone: 'mine' }),
  one('school', 'Visit from Dunmore School', 14, 15, 1, { detail: '22 children' }),
  one('elec', 'Electrician, small kiln', 14, 17, 1, { tone: 'busy' }),
  one('open', 'Open evening', 16, 17, 3),
]

/** Open the 14th to see the whole day. Arrow keys move by day, Page Down by month. */
export function PotteryMonth() {
  const [month, setMonth] = useState(at(1))
  return (
    <>
      <MonthView
        month={month}
        onMonthChange={setMonth}
        events={studio}
        now={at(14, 11)}
        onOpen={(e) => toast(e.title, { description: e.detail })}
      />
      <Toaster />
    </>
  )
}
