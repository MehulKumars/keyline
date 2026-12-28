import { NumberField } from '@/components/ui/number-field'

export function Booking() {
  return (
    <div className="flex flex-wrap gap-4">
      <NumberField label="Guests" defaultValue={2} min={1} max={12} />
      <NumberField
        label="Deposit"
        defaultValue={2500}
        min={0}
        step={500}
        format={{ style: 'currency', currency: 'INR', maximumFractionDigits: 0 }}
        className="w-44"
      />
    </div>
  )
}

export function Disabled() {
  return <NumberField aria-label="Seats" defaultValue={5} disabled />
}
