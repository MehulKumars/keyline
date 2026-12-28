import { AreaChart } from '@/components/ui/area-chart'

const data = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map((month, i) => ({
  month,
  photos: [12, 16, 21, 25, 31, 38][i] as number,
  video: [8, 9, 15, 22, 24, 33][i] as number,
}))

export function Storage() {
  return (
    <AreaChart
      stacked
      className="max-w-2xl"
      label="Storage used in GB"
      data={data}
      x="month"
      series={[
        { key: 'photos', label: 'Photos' },
        { key: 'video', label: 'Video' },
      ]}
    />
  )
}
