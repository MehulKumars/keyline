import { Meter } from '@/components/ui/meter'

const gb = (v: number, m: number) => `${v} GB of ${m} GB`

export function Quotas() {
  return (
    <div className="grid max-w-sm gap-6">
      <Meter label="Storage" value={18} max={50} format={gb} />
      <Meter label="Build minutes" value={2450} max={3000} />
      <Meter
        label="API calls this month"
        value={982114}
        max={1000000}
        dangerText="Requests stop at the limit"
      />
    </div>
  )
}
