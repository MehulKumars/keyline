import { RangeChart } from '@/components/ui/range-chart'

const low = [2, 1, 1, 1, 1, 2, 6, 14, 22, 26, 28, 30, 38, 34, 27, 24, 26, 32, 36, 30, 20, 12, 7, 4]
const now = [4, 2, 2, 1, 2, 4, 11, 21, 31, 37, 41, 58, 79, 66, 40, 33, 34]
const data = low.map((v, i) => ({
  x: `${String(i).padStart(2, '0')}:00`,
  low: v,
  high: Math.round(v * 1.45 + 5),
  value: now[i],
}))

export function CanteenQueue() {
  return <RangeChart className="max-w-2xl" label="People in the canteen, Tuesday" data={data} />
}

const nights = [
  [6.6, 7.9, 7.2],
  [6.5, 7.8, 7.5],
  [6.6, 7.8, 5.1],
  [6.4, 7.7, 6.8],
  [6.2, 7.6, 6.9],
  [7.1, 9.0, 8.4],
  [7.3, 9.2, 8.1],
] as const

export function WeekOfSleep() {
  return (
    <RangeChart
      className="max-w-xl"
      height={180}
      label="Hours slept"
      current="Slept"
      format={(v) => `${Number(v.toFixed(1))} h`}
      data={nights.map(([lowest, highest, value], i) => ({
        x: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] as string,
        low: lowest,
        high: highest,
        value,
      }))}
    />
  )
}
