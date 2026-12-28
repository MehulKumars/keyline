'use client'

import { Area, CartesianGrid, AreaChart as Plot, XAxis, YAxis } from 'recharts'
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

/** A total over time, and with `stacked` what it is made of. */
export function AreaChart({ stacked, ...props }: XyChartProps & { stacked?: boolean }) {
  const { label, data, x, format, height, className } = props
  const { series, legend, table } = xyParts(props)
  return (
    <ChartContainer label={label} table={table} legend={legend} height={height} className={className}>
      <Plot aria-label={label} data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={x} {...xAxisProps} />
        <YAxis {...yAxisProps} />
        <ChartTooltip format={format} />
        {series.map((s, i) => (
          <Area
            key={s.key}
            dataKey={s.key}
            name={s.label}
            type="monotone"
            stackId={stacked ? 'all' : undefined}
            stroke={chartColor(i)}
            strokeWidth={2}
            fill={chartColor(i)}
            fillOpacity={stacked ? 0.28 : 0.14}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </ChartContainer>
  )
}
