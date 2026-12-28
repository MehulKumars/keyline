'use client'

import { Bar, CartesianGrid, BarChart as Plot, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  chartColor,
  gridProps,
  type XyChartProps,
  xAxisProps,
  xyParts,
  yAxisProps,
} from '@/components/ui/chart'

/** Amounts compared across categories or periods. Bars always start at zero. */
export function BarChart({ stacked, ...props }: XyChartProps & { stacked?: boolean }) {
  const { label, data, x, format, height, className } = props
  const { series, legend, table } = xyParts(props)
  return (
    <ChartContainer label={label} table={table} legend={legend} height={height} className={className}>
      <Plot aria-label={label} data={data} barGap={2} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={x} {...xAxisProps} />
        <YAxis {...yAxisProps} />
        <ChartTooltip format={format} cursor={{ fill: 'var(--muted)' }} />
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            stackId={stacked ? 'all' : undefined}
            fill={chartColor(i)}
            // A line of background keeps stacked pieces apart.
            stroke={stacked ? 'var(--surface)' : undefined}
            strokeWidth={stacked ? 1 : 0}
            radius={!stacked || i === series.length - 1 ? [4, 4, 0, 0] : 0}
            maxBarSize={36}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </ChartContainer>
  )
}
