import { Bar, BarChart, XAxis } from 'recharts'
import { ChartContainer, ChartTooltip, chartColor, xAxisProps } from '@/components/ui/chart'

const data = [
  { day: 'Mon', minutes: 42 },
  { day: 'Tue', minutes: 58 },
  { day: 'Wed', minutes: 31 },
  { day: 'Thu', minutes: 74 },
  { day: 'Fri', minutes: 49 },
]

/** For a chart the ready parts do not cover: bring any recharts chart. */
export function Custom() {
  return (
    <ChartContainer
      className="max-w-md"
      height={180}
      label="Build minutes this week"
      table={{ head: ['Day', 'Minutes'], rows: data.map((d) => [d.day, d.minutes]) }}
    >
      <BarChart data={data}>
        <XAxis dataKey="day" {...xAxisProps} />
        <ChartTooltip cursor={false} />
        <Bar dataKey="minutes" name="Minutes" fill={chartColor(0)} radius={4} maxBarSize={36} />
      </BarChart>
    </ChartContainer>
  )
}
