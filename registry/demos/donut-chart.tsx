import { DonutChart } from '@/components/ui/donut-chart'

export function Traffic() {
  return (
    <DonutChart
      className="max-w-xs"
      label="Visits by source"
      totalLabel="visits"
      data={[
        { name: 'Search', value: 5420 },
        { name: 'Direct', value: 2310 },
        { name: 'Newsletter', value: 1180 },
        { name: 'Social', value: 760 },
        { name: 'Referrals', value: 410 },
        { name: 'Ads', value: 190 },
      ]}
    />
  )
}
