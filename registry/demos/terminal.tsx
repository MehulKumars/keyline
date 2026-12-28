import { Terminal } from '@/components/ui/terminal'

const move = [
  { command: 'tidepool init harbour-bookings', output: 'Created harbour-bookings with 4 files' },
  { command: 'cd harbour-bookings && tidepool migrate' },
  {
    output:
      '0001_boats.sql         applied   41 ms\n0002_moorings.sql      applied   18 ms\n0003_bookings.sql      applied   63 ms',
  },
  { command: 'tidepool check', output: '3 migrations, database and files agree', tone: 'success' as const },
]

export function Replay() {
  return <Terminal className="max-w-xl" title="~/code" steps={move} replay />
}

export function WhatWentWrong() {
  return (
    <Terminal
      className="max-w-xl"
      title="deploy@eu-west"
      steps={[
        {
          command: 'df -h /var/lib/postgresql',
          output:
            'Filesystem  Size  Used  Avail  Use%  Mounted on\n/dev/sdb1   200G  199G   1.0G  100%  /var/lib/postgresql',
        },
        {
          command: 'tidepool restore nightly.dump --into bookings_copy',
          output: 'error: needs 38 GB, 1 GB is free on /dev/sdb1\nNothing was written.',
          tone: 'error',
        },
        { prompt: 'bookings=#', command: 'drop table if exists sessions_2024;', output: 'DROP TABLE' },
      ]}
    />
  )
}

export function OneLine() {
  return (
    <Terminal
      className="max-w-xl"
      steps={[{ command: 'curl -fsS https://status.tidepool.example/ping', output: 'ok' }]}
    />
  )
}
