'use client'

import { CartesianGrid, Line, LineChart as Plot, XAxis, YAxis } from 'recharts'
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

/** Change over time, for one to five series on one scale. */
export function LineChart(props: XyChartProps) {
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
          <Line
            key={s.key}
            dataKey={s.key}
            name={s.label}
            type="monotone"
            stroke={chartColor(i)}
            strokeWidth={2}
            dot={data.length === 1}
            activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </ChartContainer>
  )
}
