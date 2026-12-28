'use client'

import { Pie, PieChart } from 'recharts'
import { ChartContainer, ChartLegend, ChartTooltip, chartColor, formatValue } from '@/components/ui/chart'
import { cn } from '@/lib/cn'

export interface DonutChartProps {
  label: string
  /** Parts of one whole. Past five, the smallest are added up as "Other". */
  data: { name: string; value: number }[]
  format?: (value: number) => string
  /** Written under the total in the middle. */
  totalLabel?: string
  height?: number
  className?: string
}

export function DonutChart({
  label,
  data,
  format = formatValue,
  totalLabel = 'Total',
  height = 220,
  className,
}: DonutChartProps) {
  let parts = data.filter((d) => d.value > 0)
  if (parts.length > 5) {
    const ranked = [...parts].sort((a, b) => b.value - a.value)
    const other = ranked.slice(4).reduce((sum, d) => sum + d.value, 0)
    parts = [...ranked.slice(0, 4), { name: 'Other', value: other }]
  }
  const total = parts.reduce((sum, d) => sum + d.value, 0)
  return (
    <div data-slot="donut-chart" className={cn('relative grid w-full min-w-0 gap-3', className)}>
      <div className="relative">
        <ChartContainer
          label={label}
          height={height}
          table={{ head: ['Part', 'Value'], rows: parts.map((d) => [d.name, format(d.value)]) }}
        >
          <PieChart aria-label={label}>
            <ChartTooltip format={format} cursor={false} />
            <Pie
              data={parts.map((d, i) => ({ ...d, fill: chartColor(i) }))}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="96%"
              startAngle={90}
              endAngle={-270}
              stroke="var(--surface)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </PieChart>
        </ChartContainer>
        {total > 0 && (
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="font-semibold text-xl">{format(total)}</span>
            <span className="text-muted-foreground text-xs">{totalLabel}</span>
          </div>
        )}
      </div>
      <ChartLegend items={parts.map((d) => ({ label: d.name, value: format(d.value) }))} />
    </div>
  )
}
