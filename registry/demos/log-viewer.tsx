'use client'

import { useEffect, useState } from 'react'
import { type LogLine, LogViewer } from '@/components/ui/log-viewer'

const boats = ['Marigold', 'Petrel', 'Low Tide', 'Annika', 'Second Wind']
const clock = (i: number) => new Date(Date.UTC(2026, 10, 14, 4, 0, 0, i * 730)).toISOString().slice(11, 23)

function line(i: number): LogLine {
  const boat = boats[i % boats.length]
  const time = clock(i)
  if (i % 97 === 96)
    return {
      time,
      level: 'error',
      text: `payment for ${boat} refused by the bank: card_expired, booking ${4100 + i} is held for 30 minutes`,
    }
  if (i % 31 === 30)
    return {
      time,
      level: 'warn',
      text: `tide service took ${820 + (i % 7) * 90} ms, using the table from 03:00`,
    }
  if (i % 4 === 1) return { time, level: 'debug', text: `cache hit moorings:falmouth:${(i * 7) % 40}` }
  return i % 2
    ? {
        time,
        level: 'info',
        text: `GET /moorings/falmouth?length=${8 + (i % 6)}m 200 in ${12 + (i % 23)} ms`,
      }
    : { time, level: 'info', text: `${boat} booked berth ${1 + (i % 38)} for ${2 + (i % 4)} nights` }
}

const start = Array.from({ length: 4200 }, (_, i) => line(i))

export function Live() {
  const [lines, setLines] = useState(start)
  useEffect(() => {
    const timer = setInterval(() => setLines((old) => [...old, line(old.length)]), 1600)
    return () => clearInterval(timer)
  }, [])
  return <LogViewer className="max-w-4xl" label="bookings-api" lines={lines} live />
}

const nightly: LogLine[] = [
  { time: '02:00:00', level: 'info', text: 'nightly backup started for 3 databases' },
  { time: '02:00:41', level: 'info', text: 'bookings: 1.9 GB written' },
  { time: '02:01:12', level: 'info', text: 'moorings: 212 MB written' },
  { time: '02:01:13', level: 'warn', text: 'photos: folder is 38 GB, 6 GB more than last week' },
  {
    time: '02:09:55',
    level: 'error',
    text: 'photos: upload stopped at 71%. The storage key ended on 13 November. Make a new one under Settings, Storage and run the backup again.',
  },
  { time: '02:09:55', level: 'info', text: '2 of 3 databases saved' },
]

export function Finished() {
  return <LogViewer className="h-80 max-w-4xl" label="Nightly backup" lines={nightly} defaultWrap />
}

export function NothingYet() {
  return <LogViewer className="h-64 max-w-4xl" label="tide-sync" lines={[]} live />
}
