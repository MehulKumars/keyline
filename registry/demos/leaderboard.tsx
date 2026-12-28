'use client'

import { useState } from 'react'
import { Leaderboard, type LeaderboardEntry } from '@/components/blocks/leaderboard'

const names: [string, string, number, number][] = [
  ['Ines Duarte', 'Night ward', 41, 214],
  ['Malik Osei', 'Kitchen', 52, 198],
  ['Freja Holm', 'Radiology', 52, 187],
  ['Dov Klein', 'Porters', 28, 171],
  ['Sunniva Aas', 'Night ward', 37, 166],
  ['Ravi Menon', 'Pharmacy', 30, 158],
  ['Clara Voss', 'Front desk', 25, 149],
  ['Owen Pryce', 'Porters', 33, 141],
  ['Leila Haddad', 'Laboratory', 19, 133],
  ['Bruno Costa', 'Kitchen', 22, 128],
  ['Hanne Berg', 'Radiology', 24, 119],
  ['Theo Lambert', 'Pharmacy', 12, 104],
  ['Mei Tanaka', 'Laboratory', 16, 96],
]
const board = (month: boolean): LeaderboardEntry[] =>
  names.map(([name, detail, week, all]) => ({ id: name, name, detail, score: month ? all : week }))

/** This week two people share first place. This month you are far down, and still on the board. */
export function CycleToWork() {
  const [period, setPeriod] = useState('month')
  return (
    <Leaderboard
      className="mx-auto max-w-xl"
      title="Cycle to work"
      note="Harbour Hospital, counted every evening"
      entries={board(period === 'month')}
      you="Hanne Berg"
      format={(n) => `${n} km`}
      periods={[
        { value: 'week', label: 'This week' },
        { value: 'month', label: 'January' },
      ]}
      period={period}
      onPeriodChange={setPeriod}
    />
  )
}

/** Best runs in a game, without a person to pin. */
export function BestRuns() {
  return (
    <Leaderboard
      className="mx-auto max-w-xl"
      title="Longest run on Kestrel Pass"
      top={4}
      format={(n) => `${n.toLocaleString('en')} m`}
      entries={[
        { id: '1', name: 'saltmoth', score: 18420 },
        { id: '2', name: 'Pim', score: 17905 },
        { id: '3', name: 'old_ferry_captain_of_the_north', score: 17905 },
        { id: '4', name: 'juniper', score: 12260 },
      ]}
    />
  )
}

export function NobodyYet() {
  return (
    <Leaderboard
      className="mx-auto max-w-xl"
      title="Cycle to work"
      entries={[]}
      empty="February starts on Monday. The first ride opens the board."
    />
  )
}

export function Loading() {
  return <Leaderboard className="mx-auto max-w-xl" title="Cycle to work" entries={[]} loading />
}
