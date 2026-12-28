import { ChartCard } from '@/components/ui/chart-card'
import { RangeChart } from '@/components/ui/range-chart'
import { SmallMultiples } from '@/components/ui/small-multiples'

const usual = [11, 11, 10, 10, 12, 14, 15, 13, 12, 11, 11, 10]
const water = [12, 13, 12, 13, 14, 17, 24, 26, 25, 13, 12, 11]
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const data = months.map((x, i) => ({
  x,
  low: (usual[i] as number) - 1,
  high: (usual[i] as number) + 2,
  value: water[i],
}))

export function WaterUse() {
  return (
    <ChartCard
      className="max-w-2xl"
      title="The house used twice as much water from July to September"
      description="Cubic metres a month in 2026, against the three years before"
      table={{
        head: ['Month', 'Usual', '2026'],
        rows: data.map((d) => [d.x, `${d.low} to ${d.high}`, d.value ?? '']),
      }}
      source="Read from the meter on the last day of each month. The leak was fixed on 28 September."
    >
      <RangeChart label="Water used per month" current="2026" data={data} height={220} />
    </ChartCard>
  )
}

const rooms = [
  { name: 'Reading room', data: [40, 62, 71, 66, 80] },
  { name: 'Study desks', data: [55, 58, 90, 96, 97] },
]

export function LoadingNewNumbers() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  return (
    <ChartCard
      className="max-w-md"
      loading
      title="Study desks are full from Wednesday"
      description="Share of library seats taken at 15:00"
      table={{ head: ['Room', ...days], rows: rooms.map((r) => [r.name, ...r.data.map((v) => `${v}%`)]) }}
    >
      <SmallMultiples
        label="Library seats taken"
        x={days}
        series={rooms}
        highlight="Study desks"
        format={(v) => `${v}%`}
      />
    </ChartCard>
  )
}
