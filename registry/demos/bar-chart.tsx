import { BarChart } from '@/components/ui/bar-chart'

const data = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map((month, i) => ({
  month,
  invoiced: [420000, 510000, 690000, 480000, 530000, 610000][i] as number,
  paid: [400000, 470000, 610000, 450000, 440000, 380000][i] as number,
}))

const money = (v: number) => `₹${new Intl.NumberFormat('en-IN').format(v)}`

export function Invoiced() {
  return (
    <BarChart
      className="max-w-2xl"
      label="Invoiced and paid"
      data={data}
      x="month"
      format={money}
      series={[
        { key: 'invoiced', label: 'Invoiced' },
        { key: 'paid', label: 'Paid' },
      ]}
    />
  )
}
