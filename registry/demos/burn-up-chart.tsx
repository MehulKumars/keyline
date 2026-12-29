import { BurnUpChart } from '@/components/ui/burn-up-chart'

const days = [
  'Mon 1',
  'Tue 2',
  'Wed 3',
  'Thu 4',
  'Fri 5',
  'Sat 6',
  'Sun 7',
  'Mon 8',
  'Tue 9',
  'Wed 10',
  'Thu 11',
  'Fri 12',
]
const done = [0, 3, 3, 8, 11, 11, 11, 16, 21]
const begun = [6, 9, 14, 17, 19, 19, 19, 27, 30]

/** Two weeks of proofreading. On Thursday a chapter was added, so there was more to do. */
export function ProofPages() {
  return (
    <BurnUpChart
      className="max-w-2xl"
      label="Pages read before printing"
      unit="pages"
      days={days.map((label, i) => ({
        label,
        scope: i < 3 ? 34 : 40,
        done: done[i],
        started: begun[i],
        off: label.startsWith('S'),
      }))}
    />
  )
}
