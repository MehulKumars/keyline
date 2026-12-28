import { LineChart } from '@/components/ui/line-chart'

const data = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map((month, i) => ({
  month,
  web: [3200, 3900, 4100, 4800, 5600, 6900][i] as number,
  shop: [2100, 2300, 3900, 2600, 2900, 3400][i] as number,
  phone: [900, 860, 1200, 700, 640, 580][i] as number,
}))

export function Orders() {
  return (
    <LineChart
      className="max-w-2xl"
      label="Orders by channel"
      data={data}
      x="month"
      series={[
        { key: 'web', label: 'Website' },
        { key: 'shop', label: 'Shop counter' },
        { key: 'phone', label: 'Phone' },
      ]}
    />
  )
}

export function NothingYet() {
  return (
    <LineChart className="max-w-md" height={180} label="Orders by channel" data={[]} x="month" series={[]} />
  )
}
