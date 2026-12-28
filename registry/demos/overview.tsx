import { Overview } from '@/components/blocks/overview'
import { Button } from '@/components/ui/button'
import { LineChart } from '@/components/ui/line-chart'

const days = (first: number, counts: number[]) =>
  counts.map((bikes, i) => ({ day: `${first + i} Dec`, bikes }))
const figures = [
  { label: 'Ready to collect', value: '5', note: 'The oldest has waited 9 days' },
  { label: 'Parts on order', value: '12', note: '3 arrive tomorrow' },
  { label: 'Free places this week', value: '4' },
  { label: 'Average time on the stand', value: '2.6 days' },
]
const history = (counts: number[]) => (
  <LineChart
    label="Bikes on the stand"
    height={208}
    data={days(8, counts)}
    x="day"
    series={[{ key: 'bikes', label: 'Bikes' }]}
  />
)

export function WorkshopMorning() {
  return (
    <Overview
      attention={[
        {
          id: 'late',
          tone: 'destructive',
          title: 'The Dawes Galaxy was promised for yesterday',
          detail: 'The spokes have not arrived.',
          action: (
            <Button size="sm" variant="outline">
              Text the owner
            </Button>
          ),
        },
        {
          id: 'stock',
          tone: 'warning',
          title: 'Two sets of 105 pads left',
          detail: 'Four jobs this week need them.',
          action: (
            <Button size="sm" variant="outline">
              Order pads
            </Button>
          ),
        },
      ]}
      lead={{
        label: 'Bikes on the stand',
        value: '11',
        note: 'Up from 7 last Monday',
        chart: history([4, 6, 5, 7, 9, 8, 6, 7, 8, 11, 9, 10, 12, 11]),
      }}
      figures={figures}
      figuresTitle="Around the shop"
    />
  )
}

export function NothingUrgent() {
  return (
    <Overview
      attention={[]}
      clear="Every job is on time and nothing is out of stock."
      lead={{
        label: 'Bikes on the stand',
        value: '4',
        note: 'Half of last week',
        chart: history([9, 8, 8, 7, 9, 8, 8, 6, 7, 5, 5, 6, 4, 4]),
      }}
      figures={figures.slice(0, 3)}
      figuresTitle="Around the shop"
    />
  )
}

export function Loading() {
  return (
    <Overview loading attention={[]} lead={{ label: 'Bikes on the stand', value: '' }} figures={figures} />
  )
}
